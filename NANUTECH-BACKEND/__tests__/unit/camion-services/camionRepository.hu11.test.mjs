import { jest } from "@jest/globals";

const mockQuery = jest.fn();

jest.unstable_mockModule("../../../src/shared/config/database.mjs", () => ({
  default: {
    query: mockQuery,
  },
}));

const { CamionRepository } = await import(
  "../../../src/functions/camion-services/camionRepository.mjs"
);

const columnasUnidades = [
  "id",
  "placa",
  "marca",
  "modelo",
  "anio",
  "capacidad_ton",
  "estado",
  "vin",
  "color",
  "fecha_registro",
  "kilometraje_actual",
  "activo",
];

const mockColumnas = () => ({
  rows: columnasUnidades.map((column_name) => ({ column_name })),
});

describe("HU11 - CamionRepository", () => {
  let repository;

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new CamionRepository();
  });

  test("getAll consulta unidades con filtros MVP", async () => {
    mockQuery
      .mockResolvedValueOnce(mockColumnas())
      .mockResolvedValueOnce({
        rows: [
          {
            id: "unidad-001",
            placa: "ABC-123",
            marca: "Volvo",
            modelo: "FH16",
            estado: "DISPONIBLE",
            horas_movimiento: 0,
            horas_detenido: 0,
          },
        ],
      });

    const result = await repository.getAll({ placa: "ABC", estado: "DISPONIBLE" });

    expect(mockQuery).toHaveBeenCalledTimes(2);
    expect(mockQuery.mock.calls[1][0]).toContain("FROM unidades u");
    expect(mockQuery.mock.calls[1][1]).toEqual(["%ABC%", "DISPONIBLE"]);
    expect(result[0].placa).toBe("ABC-123");
  });

  test("getAll mapea EN_USO a EN_JORNADA", async () => {
    mockQuery.mockResolvedValueOnce(mockColumnas()).mockResolvedValueOnce({ rows: [] });

    await repository.getAll({ estado: "EN_USO" });

    expect(mockQuery.mock.calls[1][1]).toEqual(["EN_JORNADA"]);
  });

  test("getById retorna exacto, fallback ordinal o null", async () => {
    mockQuery
      .mockResolvedValueOnce(mockColumnas())
      .mockResolvedValueOnce({ rows: [{ id: "unidad-001", placa: "ABC-123" }] });

    await expect(repository.getById("unidad-001")).resolves.toMatchObject({ placa: "ABC-123" });
    expect(mockQuery.mock.calls[1][1]).toEqual(["unidad-001"]);

    mockQuery
      .mockResolvedValueOnce(mockColumnas())
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ id: "unidad-002", placa: "DEF-456" }] });

    await expect(repository.getById("1")).resolves.toMatchObject({ placa: "DEF-456" });
    expect(mockQuery.mock.calls[4][1]).toEqual([0]);

    mockQuery.mockResolvedValueOnce(mockColumnas()).mockResolvedValueOnce({ rows: [] });
    await expect(repository.getById("unidad-x")).resolves.toBeNull();
  });

  test("getByPlaca y getByVin consultan duplicados", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: "unidad-001", placa: "ABC-123" }] });
    await expect(repository.getByPlaca("ABC-123")).resolves.toMatchObject({ placa: "ABC-123" });

    mockQuery
      .mockResolvedValueOnce(mockColumnas())
      .mockResolvedValueOnce({ rows: [{ id: "unidad-001", vin: "VINABC123" }] });
    await expect(repository.getByVin("VINABC123")).resolves.toMatchObject({ vin: "VINABC123" });

    mockQuery.mockResolvedValueOnce({ rows: [{ column_name: "id" }] });
    await expect(repository.getByVin("VINABC123")).resolves.toBeNull();
  });

  test("create inserta unidad MVP y sincroniza catalogo", async () => {
    const data = {
      placa: "XYZ-999",
      marca: "Volvo",
      modelo: "FH16",
      anio: 2024,
      capacidad_ton: 20,
      vin: "VINXYZ999",
      color: "Blanco",
      fecha_registro: "2026-05-01",
      kilometraje_actual: 0,
      notas: null,
    };

    mockQuery
      .mockResolvedValueOnce({ rows: [{ id: "unidad-001", ...data, estado: "DISPONIBLE" }] })
      .mockResolvedValueOnce({ rows: [] });

    const result = await repository.create(data);

    expect(mockQuery).toHaveBeenCalledTimes(2);
    expect(mockQuery.mock.calls[0][0]).toContain("INSERT INTO unidades");
    expect(mockQuery.mock.calls[0][0]).toContain("kilometraje_actual");
    expect(result.placa).toBe("XYZ-999");
  });

  test("syncCamionCatalog captura error sin romper", async () => {
    mockQuery.mockRejectedValueOnce(new Error("tabla camiones no existe"));

    await expect(
      repository.syncCamionCatalog({
        id: "unidad-001",
        placa: "XYZ-999",
        marca: "Volvo",
        modelo: "FH16",
      }),
    ).resolves.toBeUndefined();
  });

  test("getPanel calcula resumen operativo basico", async () => {
    mockQuery.mockResolvedValueOnce(mockColumnas()).mockResolvedValueOnce({
      rows: [
        {
          camiones: [{ placa: "ABC-123", estado: "DISPONIBLE" }],
          total_camiones: 2,
          en_uso: 1,
          disponibles: 1,
          mantenimiento: 0,
          horas_movimiento: 8,
          horas_detenido: 2,
        },
      ],
    });

    const result = await repository.getPanel({ estado: "TODOS" });

    expect(mockQuery.mock.calls[1][0]).toContain("WITH base AS");
    expect(result.resumen.total_camiones).toBe(2);
    expect(result.grafica_movimiento.porcentaje_movimiento).toBe(80);
    expect(result.grafica_movimiento.porcentaje_detenido).toBe(20);
    expect(result.camiones).toHaveLength(1);
  });

  test("exportCsv genera encabezados y filas MVP", async () => {
    mockQuery.mockResolvedValueOnce(mockColumnas()).mockResolvedValueOnce({
      rows: [
        {
          camiones: [
            {
              id: "unidad-001",
              placa: "XYZ-999",
              marca: "Volvo",
              modelo: "FH16",
              anio: 2024,
              capacidad_ton: 20,
              estado: "DISPONIBLE",
              vin: "VINXYZ999",
              color: "Blanco",
              kilometros_totales: 1500,
              fecha_registro: "2026-05-01",
            },
          ],
          total_camiones: 1,
          en_uso: 0,
          disponibles: 1,
          mantenimiento: 0,
          horas_movimiento: 0,
          horas_detenido: 0,
        },
      ],
    });

    const csv = await repository.exportCsv({ estado: "DISPONIBLE" });

    expect(csv).toContain("Placa");
    expect(csv).toContain("XYZ-999");
    expect(csv).toContain("Capacidad (ton)");
  });

  test("propaga errores de consultas principales", async () => {
    mockQuery.mockResolvedValueOnce(mockColumnas()).mockRejectedValueOnce(new Error("DB error"));
    await expect(repository.getAll()).rejects.toThrow("Error al obtener camiones");

    mockQuery.mockResolvedValueOnce(mockColumnas()).mockRejectedValueOnce(new Error("DB error"));
    await expect(repository.getPanel()).rejects.toThrow("Error al obtener panel de camiones");
  });
});
