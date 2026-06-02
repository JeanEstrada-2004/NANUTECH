import { JornadaService } from "./jornadaService.mjs";
import { successResponse, errorResponse } from "../../shared/utils/response/response.mjs";
import { getCurrentSession } from "../auth-services/authService.mjs";

const ADMIN_ROLES = ["admin", "gerente"];
const OPERATIVE_ROLES = ["admin", "gerente", "chofer"];

const normalizeRole = (role) => `${role || ""}`.toLowerCase();

const getAuthorizationHeader = (event) =>
  event.headers?.Authorization || event.headers?.authorization;

const getSessionUserId = (session) => session.user?.id || null;

const createRoleError = (message = "No tienes permisos para esta operacion") => {
  const error = new Error(message);
  error.statusCode = 403;
  error.code = "FORBIDDEN_ROLE";
  return error;
};

const requireRoles = async (event, allowedRoles) => {
  const session = await getCurrentSession(getAuthorizationHeader(event));
  const role = normalizeRole(session.role);

  if (!allowedRoles.includes(role)) {
    throw createRoleError();
  }

  return { ...session, role };
};

function parseJsonBody(event) {
  if (!event.body) return {};

  try {
    return JSON.parse(event.body);
  } catch {
    const error = new Error("El cuerpo de la solicitud no es un JSON valido.");
    error.statusCode = 400;
    error.code = "INVALID_REQUEST_BODY";
    throw error;
  }
}

function resolveErrorResponse(error) {
  const statusCode =
    error.statusCode || (/(requerido|invalido|validacion|inv[aá]lido|validaci[oó]n)/i.test(error.message) ? 400 : 500);

  return errorResponse(error.message, statusCode, {
    code: error.code || "JORNADA_ERROR",
  });
}

const ensureChoferOwnsConductor = (session, conductorId) => {
  if (session.role !== "chofer") return;

  const userId = getSessionUserId(session);
  if (!userId || `${userId}` !== `${conductorId}`) {
    throw createRoleError("El chofer solo puede operar su propia jornada");
  }
};

export const createJornadaController = async (event) => {
  try {
    const session = await requireRoles(event, ADMIN_ROLES);
    const body = parseJsonBody(event);
    const jornadaService = new JornadaService();
    const jornada = await jornadaService.createJornada({
      ...body,
      creado_por: getSessionUserId(session) || body.creado_por,
    });

    return successResponse(jornada, "Jornada registrada exitosamente.");
  } catch (error) {
    console.error("Error en createJornadaController:", error);
    return resolveErrorResponse(error);
  }
};

export const getCurrentJornadaController = async (event) => {
  try {
    const session = await requireRoles(event, OPERATIVE_ROLES);
    const jornadaService = new JornadaService();
    const conductorId =
      event.pathParameters?.conductorId ||
      event.queryStringParameters?.conductor_id ||
      getSessionUserId(session);

    ensureChoferOwnsConductor(session, conductorId);

    const jornada = await jornadaService.getCurrentJornada(conductorId);
    return successResponse(jornada, "Jornada actual obtenida exitosamente.");
  } catch (error) {
    console.error("Error en getCurrentJornadaController:", error);
    return resolveErrorResponse(error);
  }
};

export const startTurnController = async (event) => {
  try {
    const session = await requireRoles(event, OPERATIVE_ROLES);
    const body = parseJsonBody(event);

    if (session.role === "chofer") {
      body.conductor_id = getSessionUserId(session);
    }

    const jornadaService = new JornadaService();
    const jornada = await jornadaService.startTurn(body);

    return successResponse(jornada, "Turno iniciado exitosamente.");
  } catch (error) {
    console.error("Error en startTurnController:", error);
    return resolveErrorResponse(error);
  }
};

export const finishTurnController = async (event) => {
  try {
    const session = await requireRoles(event, OPERATIVE_ROLES);
    const body = parseJsonBody(event);

    if (session.role === "chofer") {
      body.conductor_id = getSessionUserId(session);
    }

    const jornadaService = new JornadaService();
    const jornada = await jornadaService.finishTurn(body);

    return successResponse(jornada, "Turno finalizado exitosamente.");
  } catch (error) {
    console.error("Error en finishTurnController:", error);
    return resolveErrorResponse(error);
  }
};

export const getAllJornadasController = async (event) => {
  try {
    await requireRoles(event, ADMIN_ROLES);
    const jornadaService = new JornadaService();
    const { q, conductor_id, fecha_desde, fecha_hasta } = event.queryStringParameters || {};

    if (fecha_desde && fecha_hasta && fecha_desde > fecha_hasta) {
      return errorResponse("La fecha de inicio no puede ser posterior a la fecha de fin.", 400, {
        code: "INVALID_DATE_RANGE",
      });
    }

    const data = await jornadaService.getAllJornadas({
      q,
      conductor_id,
      fecha_desde,
      fecha_hasta,
    });
    return successResponse(data, "Jornadas obtenidas exitosamente.");
  } catch (error) {
    console.error("Error en getAllJornadasController:", error);
    return resolveErrorResponse(error);
  }
};

export const getManagerHistoryController = async (event) => {
  try {
    await requireRoles(event, ADMIN_ROLES);
    const jornadaService = new JornadaService();
    const { conductor, estado_alerta, fecha_desde, fecha_hasta, observaciones } =
      event.queryStringParameters || {};

    if (fecha_desde && fecha_hasta && fecha_desde > fecha_hasta) {
      return errorResponse("La fecha de inicio no puede ser posterior a la fecha de fin.", 400, {
        code: "INVALID_DATE_RANGE",
      });
    }

    const data = await jornadaService.getAllJornadas({
      conductor,
      estado_alerta,
      fecha_desde,
      fecha_hasta,
      observaciones,
    });

    return successResponse(data, "Historial gerencial obtenido exitosamente.");
  } catch (error) {
    console.error("Error en getManagerHistoryController:", error);
    return resolveErrorResponse(error);
  }
};

export const getHistorialMetricsController = async (event) => {
  try {
    await requireRoles(event, ADMIN_ROLES);
    const jornadaService = new JornadaService();
    const metrics = await jornadaService.getHistorialMetrics(event.queryStringParameters || {});

    return successResponse(metrics, "Metricas gerenciales obtenidas exitosamente.");
  } catch (error) {
    console.error("Error en getHistorialMetricsController:", error);
    return resolveErrorResponse(error);
  }
};

export const getAlertDetailController = async (event) => {
  try {
    await requireRoles(event, ADMIN_ROLES);
    const jornadaService = new JornadaService();
    const jornadaId = event.pathParameters?.jornadaId;
    const detail = await jornadaService.getAlertDetail(jornadaId);

    return successResponse(detail, "Detalle de alerta obtenido exitosamente.");
  } catch (error) {
    console.error("Error en getAlertDetailController:", error);
    return resolveErrorResponse(error);
  }
};

export const exportCsvController = async (event) => {
  try {
    await requireRoles(event, ADMIN_ROLES);
    const jornadaService = new JornadaService();
    const { q, conductor_id, fecha_desde, fecha_hasta } = event.queryStringParameters || {};
    const csv = await jornadaService.generateCsv({
      q,
      conductor_id,
      fecha_desde,
      fecha_hasta,
    });

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="jornadas.csv"',
        "Access-Control-Allow-Origin": "*",
      },
      body: csv,
    };
  } catch (error) {
    console.error("Error en exportCsvController:", error);
    return resolveErrorResponse(error);
  }
};
