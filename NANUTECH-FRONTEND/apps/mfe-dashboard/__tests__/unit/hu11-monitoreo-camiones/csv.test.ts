import { afterEach, describe, expect, it, vi } from "vitest";
import type { CamionHu11 } from "@nanutech/api-client";
import { buildCsv, downloadCsv } from "../../../src/modules/monitoreo-camiones/utils/csv";

const camionMock: CamionHu11 = {
  id: "unidad-001",
  placa: "ABC-123",
  marca: 'Volvo "Especial"',
  modelo: "FH16",
  anio: 2022,
  capacidad_ton: 28,
  estado: "DISPONIBLE",
  vin: "VINABC123",
  color: "Azul",
  kilometraje_actual: 1200,
  fecha_registro: "2026-04-07",
  horas_movimiento: 0,
  horas_detenido: 0,
  horas_totales: 0,
  kilometros_totales: 1500,
  activo: true,
};

describe("utils/csv", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("genera un CSV con encabezados y valores escapados", () => {
    const csv = buildCsv([camionMock]);

    expect(csv).toContain('"ID","Placa","Marca","Modelo","A');
    expect(csv).toContain('"unidad-001","ABC-123","Volvo ""Especial"""');
    expect(csv).toContain('"VINABC123","Azul","1500","2026-04-07"');
  });

  it("crea un enlace temporal para descargar el CSV", () => {
    const createObjectUrl = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:camiones");
    const revokeObjectUrl = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    downloadCsv("contenido,csv");

    expect(createObjectUrl).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrl).toHaveBeenCalledWith("blob:camiones");
  });
});
