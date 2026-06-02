import { jest } from "@jest/globals";
import { CamionService } from "../../../src/functions/camion-services/camionService.mjs";

describe("HU11 - CamionService", () => {
  let service;

  beforeEach(() => {
    service = new CamionService();
    service.repository = {
      getAll: jest.fn(),
      getById: jest.fn(),
      getByPlaca: jest.fn(),
      getByVin: jest.fn(),
      create: jest.fn(),
      getPanel: jest.fn(),
      exportCsv: jest.fn(),
    };
  });

  const camionValido = {
    placa: "xyz-999",
    marca: "Volvo",
    modelo: "FH16",
    anio: 2024,
    capacidad_ton: 20,
    vin: "vinxyz999",
    color: "Blanco",
  };

  test("valida camion MVP y normaliza campos", () => {
    const result = service.validateCreateCamion(camionValido);

    expect(result).toMatchObject({
      placa: "XYZ-999",
      vin: "VINXYZ999",
      estado: "DISPONIBLE",
      capacidad_ton: 20,
      color: "Blanco",
    });
  });

  test("normaliza EN_USO a EN_JORNADA", () => {
    const result = service.validateCreateCamion({
      ...camionValido,
      estado: "EN_USO",
    });

    expect(result.estado).toBe("EN_JORNADA");
  });

  test("rechaza campos requeridos invalidos", () => {
    expect(() => service.validateCreateCamion({ ...camionValido, placa: "" })).toThrow("placa");
    expect(() => service.validateCreateCamion({ ...camionValido, marca: "   " })).toThrow("marca");
    expect(() => service.validateCreateCamion({ ...camionValido, modelo: "   " })).toThrow("modelo");
    expect(() => service.validateCreateCamion({ ...camionValido, vin: "" })).toThrow("vin");
    expect(() => service.validateCreateCamion({ ...camionValido, color: " " })).toThrow("color");
  });

  test("rechaza anio, capacidad y estado invalidos", () => {
    expect(() => service.validateCreateCamion({ ...camionValido, anio: 1800 })).toThrow(
      "Anio fuera del rango permitido",
    );
    expect(() => service.validateCreateCamion({ ...camionValido, capacidad_ton: 0 })).toThrow(
      "La capacidad debe ser mayor a 0 toneladas",
    );
    expect(() => service.validateCreateCamion({ ...camionValido, estado: "OCUPADO" })).toThrow(
      "Estado de camion invalido",
    );
  });

  test("getAllCamiones retorna lista de modelos", async () => {
    service.repository.getAll.mockResolvedValue([
      {
        id: "unidad-001",
        placa: "ABC-123",
        marca: "Volvo",
        modelo: "FH16",
        estado: "DISPONIBLE",
      },
    ]);

    const result = await service.getAllCamiones({ estado: "DISPONIBLE" });

    expect(service.repository.getAll).toHaveBeenCalledWith({ estado: "DISPONIBLE" });
    expect(result).toHaveLength(1);
    expect(result[0].placa).toBe("ABC-123");
  });

  test("getCamionById retorna camion o falla controlado", async () => {
    service.repository.getById.mockResolvedValueOnce({
      id: "unidad-001",
      placa: "ABC-123",
      marca: "Volvo",
      modelo: "FH16",
      estado: "DISPONIBLE",
    });

    await expect(service.getCamionById("unidad-001")).resolves.toMatchObject({
      placa: "ABC-123",
    });

    service.repository.getById.mockResolvedValueOnce(null);
    await expect(service.getCamionById("unidad-x")).rejects.toThrow("Camion no encontrado");
    await expect(service.getCamionById()).rejects.toThrow("El id es requerido");
  });

  test("createCamion registra unidad MVP", async () => {
    service.repository.getByPlaca.mockResolvedValue(null);
    service.repository.getByVin.mockResolvedValue(null);
    service.repository.create.mockResolvedValue({
      id: "unidad-001",
      placa: "XYZ-999",
      marca: "Volvo",
      modelo: "FH16",
      anio: 2024,
      capacidad_ton: 20,
      estado: "DISPONIBLE",
      vin: "VINXYZ999",
      color: "Blanco",
      kilometraje_actual: 0,
    });

    const result = await service.createCamion(camionValido);

    expect(service.repository.getByPlaca).toHaveBeenCalledWith("XYZ-999");
    expect(service.repository.getByVin).toHaveBeenCalledWith("VINXYZ999");
    expect(service.repository.create).toHaveBeenCalledWith(expect.objectContaining({
      placa: "XYZ-999",
      marca: "Volvo",
      modelo: "FH16",
      vin: "VINXYZ999",
      color: "Blanco",
    }));
    expect(result.confirmacion.message).toBe("Camion registrado con exito");
  });

  test("createCamion rechaza duplicados", async () => {
    service.repository.getByPlaca.mockResolvedValueOnce({ id: "unidad-existente" });
    await expect(service.createCamion(camionValido)).rejects.toThrow(
      "Ya existe un camion con esta placa",
    );

    service.repository.getByPlaca.mockResolvedValueOnce(null);
    service.repository.getByVin.mockResolvedValueOnce({ id: "unidad-existente" });
    await expect(service.createCamion(camionValido)).rejects.toThrow(
      "Ya existe un camion con este VIN",
    );

    expect(service.repository.create).not.toHaveBeenCalled();
  });

  test("delegados de panel y CSV usan repository", async () => {
    const panelMock = {
      resumen: { total_camiones: 3 },
      grafica_movimiento: { porcentaje_movimiento: 0, porcentaje_detenido: 0 },
      camiones: [],
    };
    service.repository.getPanel.mockResolvedValue(panelMock);
    service.repository.exportCsv.mockResolvedValue('"ID","Placa"');

    await expect(service.getPanel({ estado: "DISPONIBLE" })).resolves.toBe(panelMock);
    await expect(service.exportCsv({ estado: "DISPONIBLE" })).resolves.toContain("Placa");
  });
});
