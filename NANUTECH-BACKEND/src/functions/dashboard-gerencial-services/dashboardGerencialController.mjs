import { getDashboardGerencialService } from "./dashboardGerencialService.mjs";
import { getCurrentSession } from "../auth-services/authService.mjs";
import { errorResponse, successResponse } from "../../shared/utils/response/response.mjs";

export const getDashboardGerencialController = async (event) => {
  try {
    const authorizationHeader = event.headers?.Authorization || event.headers?.authorization;

    if (!authorizationHeader) {
      return errorResponse("Token requerido", 401);
    }

    const session = await getCurrentSession(authorizationHeader);

    // Solo Gerente puede acceder
    if (!["gerente", "admin"].includes(session.role.toLowerCase())) {
      return errorResponse("Solo Gerencia o Administrador puede acceder a este dashboard", 403);
    }

    // Extraer filtros (tiempo = 'hoy', 'semana', 'mes', 'todas')
    const tiempo = event.queryStringParameters?.tiempo || "todas";
    const search = event.queryStringParameters?.search || "";

    const data = await getDashboardGerencialService(tiempo, search);

    return successResponse(data, "Dashboard gerencial obtenido correctamente");
  } catch (error) {
    console.error("Error en controller (Dashboard Gerencial):", error);
    return errorResponse("Error interno del servidor", 500, {
      code: "DASHBOARD_GERENCIAL_ERROR",
    });
  }
};
