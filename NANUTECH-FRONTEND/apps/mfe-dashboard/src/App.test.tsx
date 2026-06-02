import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { getCamiones, getDashboard } from "@nanutech/api-client";
import { AppRoutes } from "./App";
import "@testing-library/jest-dom";

vi.mock("@nanutech/api-client", () => ({
  getCamiones: vi.fn(),
  getDashboard: vi.fn(),
}));

describe("Dashboard Microfrontend", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getCamiones).mockResolvedValue([
      { id: "cam-1", placa: "ABC-123", estado: "DISPONIBLE" },
      { id: "cam-2", placa: "DEF-456", estado: "EN_JORNADA" },
    ]);
    vi.mocked(getDashboard).mockResolvedValue({
      kpis: {
        totalCamiones: 2,
        contratosActivos: 1,
        alertasActivas: 0,
        ingresos: 1200,
        jornadasCompletadas: 4,
        jornadasActivas: 1,
        horasTotales: 12,
        kilometrosTotales: 300,
      },
      alertas: {
        alertasActivas: [],
        contratosPorExpirar: [],
      },
      graficas: {
        alertas: [],
        camiones: [
          { estado: "DISPONIBLE", total: 1 },
          { estado: "EN_JORNADA", total: 1 },
        ],
      },
      topCamiones: [{ unidad: "cam-1", placa: "ABC-123", kilometros: 180 }],
      contratos: [{ id: "cont-1", cliente: "Cliente MVP", tarifa: 1200, fecha_fin: "2026-12-31" }],
    });
  });

  it("renderiza el titulo principal cuando se abre el MFE directo", async () => {
    render(
      <MemoryRouter>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Dashboard Administrativo")).toBeInTheDocument();
    });
  });

  it("renderiza el dashboard admin cuando el shell lo monta en /dashboard/admin/*", async () => {
    render(
      <MemoryRouter initialEntries={["/dashboard/admin/dashboard"]}>
        <Routes>
          <Route path="/dashboard/admin/*" element={<AppRoutes />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Dashboard Administrativo")).toBeInTheDocument();
    });
  });
});
