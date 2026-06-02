import { ContratoRepository } from "./contratoRepository.mjs";
import { Contrato } from "./contratoModel.mjs";
import { ContratoValidator } from "../../shared/utils/validators/contratoValidator.mjs";

const normalizeComparableValue = (value) => {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (value === undefined || value === null) return value;
  return `${value}`;
};

const valuesAreEqual = (currentValue, nextValue) =>
  normalizeComparableValue(currentValue) === normalizeComparableValue(nextValue);

const buildHttpError = (message, statusCode, code) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
};

export class ContratoService {
  constructor() {
    this.contratoRepository = new ContratoRepository();
  }

  async getAllVigentes() {
    const rows = await this.contratoRepository.getAllVigentes();
    return Contrato.fromDatabaseList(rows);
  }

  async createContrato(data) {
    ContratoValidator.validateContrato(data);
    const row = await this.contratoRepository.createContrato(data);
    return Contrato.fromDatabase(row);
  }

  async getIndicadores() {
    return this.contratoRepository.getIndicadores();
  }

  async getAllContratos(filtros = {}, pagination = {}) {
    const { rows, total, page, limit } = await this.contratoRepository.findAll(filtros, pagination);

    return {
      data: rows,
      meta: {
        total,
        page,
        limit,
        total_pages: Math.ceil(total / limit),
      },
    };
  }

  async getContratoById(id) {
    return this.contratoRepository.findById(id);
  }

  async updateContrato(id, data, ip, usuarioId = null) {
    const actual = await this.contratoRepository.findById(id);

    if (!actual) {
      throw buildHttpError("Contrato no encontrado", 404, "CONTRATO_NOT_FOUND");
    }

    const fechaInicio = data.fecha_inicio || actual.fecha_inicio;
    const fechaFin = data.fecha_fin || actual.fecha_fin;

    if (fechaFin && fechaInicio && normalizeComparableValue(fechaFin) < normalizeComparableValue(fechaInicio)) {
      throw buildHttpError("Fecha fin no puede ser menor a inicio", 400, "CONTRATO_INVALID_DATES");
    }

    if (data.tarifa !== undefined && Number(data.tarifa) < 0) {
      throw buildHttpError("La tarifa no puede ser negativa", 400, "CONTRATO_INVALID_TARIFA");
    }

    if (data.descripcion !== undefined && `${data.descripcion}`.trim() === "") {
      throw buildHttpError("La descripcion no puede estar vacia", 400, "CONTRATO_INVALID_DESCRIPCION");
    }

    const tarifas = {
      ...(data.tarifas || {}),
      tarifa_base: data.tarifa_base ?? data.tarifas?.tarifa_base,
      tarifa_por_km: data.tarifa_por_km ?? data.tarifas?.tarifa_por_km,
      tarifa_por_hora: data.tarifa_por_hora ?? data.tarifas?.tarifa_por_hora,
      tarifa_por_tonelada: data.tarifa_por_tonelada ?? data.tarifas?.tarifa_por_tonelada,
      tarifa_espera: data.tarifa_espera ?? data.tarifas?.tarifa_espera,
      total_referencial: data.total_referencial ?? data.tarifas?.total_referencial,
    };

    await this.#registrarCambiosContrato(id, actual, data, tarifas, ip, usuarioId);

    await this.contratoRepository.updateContrato(id, {
      ...data,
      updated_by: usuarioId,
    });
    await this.contratoRepository.updateRuta(id, data);
    await this.contratoRepository.updateTarifas(id, tarifas);

    return this.contratoRepository.findById(id);
  }

  async assignUnidades(id, unidades, usuarioId = null) {
    if (!Array.isArray(unidades)) {
      throw buildHttpError(
        "El payload de unidades debe ser un arreglo",
        400,
        "CONTRATO_UNIDADES_INVALID_PAYLOAD"
      );
    }

    const contrato = await this.contratoRepository.findById(id);
    if (!contrato) {
      throw buildHttpError("Contrato no encontrado", 404, "CONTRATO_NOT_FOUND");
    }

    await this.contratoRepository.deleteUnidades(id);

    for (const unidad of unidades) {
      await this.contratoRepository.insertUnidad(id, unidad, usuarioId);
    }

    await this.contratoRepository.insertHistorial({
      contrato_id: id,
      campo: "unidades",
      valor_anterior: JSON.stringify((contrato.unidades || []).map((unidad) => unidad.id || unidad.unidad_id)),
      valor_nuevo: JSON.stringify(unidades),
      detalle: "Asignacion de unidades actualizada",
      usuario_id: usuarioId,
      ip_address: null,
    });

    return this.contratoRepository.findById(id);
  }

  async #registrarCambiosContrato(id, actual, data, tarifas, ip, usuarioId) {
    const auditableFields = [
      "cliente",
      "ruc",
      "descripcion",
      "tipo_servicio",
      "fecha_inicio",
      "fecha_fin",
      "tarifa",
      "moneda",
      "estado",
      "activo",
      "origen",
      "destino",
      "distancia_estimada_km",
    ];

    for (const field of auditableFields) {
      if (data[field] !== undefined && !valuesAreEqual(actual[field], data[field])) {
        await this.contratoRepository.insertHistorial({
          contrato_id: id,
          campo: field,
          valor_anterior: actual[field],
          valor_nuevo: data[field],
          usuario_id: usuarioId,
          ip_address: ip,
        });
      }
    }

    for (const field of [
      "tarifa_base",
      "tarifa_por_km",
      "tarifa_por_hora",
      "tarifa_por_tonelada",
      "tarifa_espera",
      "total_referencial",
    ]) {
      if (tarifas[field] !== undefined && !valuesAreEqual(actual[field], tarifas[field])) {
        await this.contratoRepository.insertHistorial({
          contrato_id: id,
          campo: field,
          valor_anterior: actual[field],
          valor_nuevo: tarifas[field],
          usuario_id: usuarioId,
          ip_address: ip,
        });
      }
    }
  }
}
