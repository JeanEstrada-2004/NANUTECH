import { UnidadService } from "./unidadService.mjs";
import { successResponse, errorResponse } from "../../shared/utils/response/response.mjs";
import { SUCCESS_MESSAGES } from "../../shared/constants/successMessages.mjs";
import { getCurrentSession } from "../auth-services/authService.mjs";

const requireUnidadRole = async (event) => {
  const authorizationHeader = event.headers?.Authorization || event.headers?.authorization;
  const session = await getCurrentSession(authorizationHeader);
  const role = `${session.role || ""}`.toLowerCase();

  if (!["admin", "gerente"].includes(role)) {
    const error = new Error("Solo Administrador o Gerente puede consultar unidades disponibles");
    error.statusCode = 403;
    error.code = "FORBIDDEN_ROLE";
    throw error;
  }

  return session;
};

export const getAllDisponiblesController = async (event) => {
  try {
    await requireUnidadRole(event);

    const unidadService = new UnidadService();
    const unidades = await unidadService.getAllDisponibles();
    return successResponse(unidades, SUCCESS_MESSAGES.UNIDADES_RETRIEVED);
  } catch (error) {
    console.error("Error en getAllDisponiblesController:", error);
    return errorResponse(error.message, error.statusCode || 500, {
      code: error.code || "UNIDAD_ERROR",
    });
  }
};
