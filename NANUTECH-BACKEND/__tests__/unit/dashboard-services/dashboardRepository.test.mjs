import { jest, describe, it, expect, beforeEach, beforeAll } from "@jest/globals";

const query = jest.fn();

let repository;

jest.unstable_mockModule("../../../src/shared/config/database.mjs", () => ({
  query,
}));

beforeAll(async () => {
  repository = await import("../../../src/functions/dashboard-services/dashboardRepository.mjs");
});

describe("dashboardRepository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  it("getKPIs convierte contadores e ingresos a numeros", async () => {
    query
      .mockResolvedValueOnce({ rows: [{ count: "5" }] })
      .mockResolvedValueOnce({ rows: [{ count: "3" }] })
      .mockResolvedValueOnce({ rows: [{ count: "2" }] })
      .mockResolvedValueOnce({ rows: [{ total: "1200.50" }] })
      .mockResolvedValueOnce({ rows: [{ count: "9" }] })
      .mockResolvedValueOnce({ rows: [{ count: "1" }] })
      .mockResolvedValueOnce({ rows: [{ total: "12.345" }] })
      .mockResolvedValueOnce({ rows: [{ total: "450.5" }] });

    const result = await repository.getKPIs();

    expect(result).toEqual({
      totalCamiones: 5,
      contratosActivos: 3,
      alertasActivas: 2,
      ingresos: 1200.5,
      jornadasCompletadas: 9,
      jornadasActivas: 1,
      horasTotales: 12.35,
      kilometrosTotales: 450.5,
    });
    expect(query).toHaveBeenCalledTimes(8);
  });

  it("getKPIs propaga errores de consulta", async () => {
    query.mockRejectedValue(new Error("DB error"));

    await expect(repository.getKPIs()).rejects.toThrow("DB error");
  });

  it("getAlertas mapea alertas activas y contratos por expirar", async () => {
    query
      .mockResolvedValueOnce({
        rows: [{
          id: "a1",
          tipo: "PANICO",
          placa: "ABC-123",
          estado: "ACTIVA",
          severidad: "ALTA",
          fecha_hora: "2026-06-01T10:00:00Z",
        }],
      })
      .mockResolvedValueOnce({
        rows: [{ id: "c1", cliente: "Cliente", tarifa: "900.00", fecha_fin: "2026-05-30" }],
      });

    const result = await repository.getAlertas();

    expect(result.alertasActivas).toEqual([
      {
        id: "a1",
        tipo: "PANICO",
        placa: "ABC-123",
        estado: "ACTIVA",
        severidad: "ALTA",
        fecha_hora: "2026-06-01T10:00:00Z",
      },
    ]);
    expect(result.contratosPorExpirar).toEqual([
      { id: "c1", cliente: "Cliente", tarifa: 900, fecha_fin: "2026-05-30" },
    ]);
  });

  it("getGraficas retorna agrupaciones numericas", async () => {
    query
      .mockResolvedValueOnce({
        rows: [
          { estado: "ACTIVA", total: "2" },
          { estado: "RESUELTA", total: "1" },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          { estado: "DISPONIBLE", total: "3" },
          { estado: "EN_JORNADA", total: "1" },
        ],
      });

    const result = await repository.getGraficas();

    expect(result).toEqual({
      alertas: [
        { estado: "ACTIVA", total: 2, porcentaje: 66.67 },
        { estado: "RESUELTA", total: 1, porcentaje: 33.33 },
      ],
      camiones: [
        { estado: "DISPONIBLE", total: 3, porcentaje: 75 },
        { estado: "EN_JORNADA", total: 1, porcentaje: 25 },
      ],
    });
  });

  it("getGraficas retorna arrays vacios si falla la consulta", async () => {
    query.mockRejectedValue(new Error("DB error"));

    const result = await repository.getGraficas();

    expect(result).toEqual({ alertas: [], camiones: [] });
  });

  it("getTopCamiones mapea kilometros por unidad", async () => {
    query.mockResolvedValue({
      rows: [{
        unidad: "u1",
        placa: "ABC-123",
        modelo: "FH16",
        kilometros: "250.5",
        horas: "5",
      }],
    });

    const result = await repository.getTopCamiones();

    expect(result).toEqual([{
      unidad: "u1",
      placa: "ABC-123",
      modelo: "FH16",
      kilometros: 250.5,
      horas: 5,
      eficiencia: 50.1,
    }]);
  });

  it("getContratos mapea contratos activos", async () => {
    query.mockResolvedValue({
      rows: [{
        id: "c1",
        cliente: "Cliente",
        tarifa: "1500.00",
        fecha_fin: "2026-06-01",
        camiones_asignados: "2",
      }],
    });

    const result = await repository.getContratos();

    expect(result).toEqual([
      {
        id: "c1",
        cliente: "Cliente",
        tarifa: 1500,
        fecha_fin: "2026-06-01",
        camionesAsignados: 2,
      },
    ]);
  });

  it("getTopCamiones y getContratos propagan errores criticos", async () => {
    query.mockRejectedValueOnce(new Error("Top error"));
    await expect(repository.getTopCamiones()).rejects.toThrow("Top error");

    query.mockRejectedValueOnce(new Error("Contratos error"));
    await expect(repository.getContratos()).rejects.toThrow("Contratos error");
  });
});
