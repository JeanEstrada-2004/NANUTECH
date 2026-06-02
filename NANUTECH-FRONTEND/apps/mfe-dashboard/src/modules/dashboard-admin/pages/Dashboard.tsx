import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getCamiones, getDashboard, type Camion, type DashboardPayload } from "@nanutech/api-client";
import {
  ADMIN_DASHBOARD_HOME,
  adminNavItems,
  adminNavLinkClassName,
} from "../../../navigation/adminNav";
import { AdminSidebarSession } from "../../../components/AdminSidebarSession";

type DashboardCamion = Camion & {
  status?: string;
};

const numberFormat = new Intl.NumberFormat("es-PE");

function formatNumber(value: number) {
  return numberFormat.format(Number.isFinite(value) ? value : 0);
}

function KpiCard({
  label,
  value,
  helper,
  tone,
  icon,
}: {
  label: string;
  value: string | number;
  helper: string;
  tone: "blue" | "green" | "red" | "purple" | "orange";
  icon: string;
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-500",
    green: "bg-green-50 text-green-500",
    red: "bg-red-50 text-red-500",
    purple: "bg-purple-50 text-purple-500",
    orange: "bg-orange-50 text-orange-500",
  };

  return (
    <article className="flex items-start justify-between rounded-lg border border-gray-200 bg-white p-5">
      <div>
        <p className="mb-1 text-xs text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        <p className="mt-1.5 text-xs text-gray-500">{helper}</p>
      </div>
      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg text-lg font-bold ${tones[tone]}`}>
        {icon}
      </div>
    </article>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="grid h-[260px] place-items-center rounded-lg border border-dashed border-gray-200 text-sm text-gray-500">
      {message}
    </div>
  );
}

function Dashboard() {
  const [camiones, setCamiones] = useState<DashboardCamion[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [horaActual, setHoraActual] = useState("");
  const [fechaActual, setFechaActual] = useState("");

  useEffect(() => {
    const actualizar = () => {
      const ahora = new Date();
      setHoraActual(
        ahora.toLocaleTimeString("es-PE", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }),
      );
      setFechaActual(
        ahora.toLocaleDateString("es-PE", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      );
    };

    actualizar();
    const iv = window.setInterval(actualizar, 1000);
    return () => window.clearInterval(iv);
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [camionesResult, dashboardResult] = await Promise.all([getCamiones(), getDashboard()]);
        if (!active) return;

        setCamiones(camionesResult);
        setDashboardData(dashboardResult);
        setLoadError("");
      } catch {
        if (!active) return;
        setCamiones([]);
        setDashboardData(null);
        setLoadError("No se pudo cargar el dashboard administrativo desde el backend.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  const camionesActivos = useMemo(
    () =>
      camiones.filter((c) => {
        const estado = (c?.estado || c?.status || "").toLowerCase();
        return estado === "activo" || estado === "disponible";
      }),
    [camiones],
  );

  const totalCamiones = dashboardData?.kpis?.totalCamiones ?? camiones.length;
  const activosFromGrafica = dashboardData?.graficas?.camiones?.find(
    (g) => (g.estado || "").toUpperCase() === "EN_JORNADA",
  )?.total;
  const disponiblesFromGrafica = dashboardData?.graficas?.camiones?.find(
    (g) => (g.estado || "").toUpperCase() === "DISPONIBLE",
  )?.total;
  const camionesEnUso = activosFromGrafica ?? Math.max(0, totalCamiones - camionesActivos.length);
  const camionesDisponibles = disponiblesFromGrafica ?? camionesActivos.length;
  const contratosTotales = dashboardData?.contratos?.length ?? 0;
  const contratosActivosKpi = dashboardData?.kpis?.contratosActivos ?? contratosTotales;
  const contratosPorExpirar = dashboardData?.alertas?.contratosPorExpirar?.length ?? 0;
  const alertasActivasCount = dashboardData?.kpis?.alertasActivas ?? dashboardData?.alertas?.alertasActivas?.length ?? 0;
  const ingresosEstimados = dashboardData?.kpis?.ingresos ?? 0;
  const jornadasCompletadas = dashboardData?.kpis?.jornadasCompletadas ?? 0;
  const jornadasActivas = dashboardData?.kpis?.jornadasActivas ?? 0;
  const horasTotales = dashboardData?.kpis?.horasTotales ?? 0;
  const kilometrosTotales = dashboardData?.kpis?.kilometrosTotales ?? 0;

  const alertasResumen = dashboardData?.graficas?.alertas ?? [];
  const estadoCamionesChartData = (dashboardData?.graficas?.camiones ?? []).map((item) => ({
    name: item.estado || "Sin estado",
    total: item.total ?? item.total_estados ?? 0,
  }));
  const kmChartData = (dashboardData?.topCamiones ?? []).map((item, index) => ({
    name: item.placa || `Unidad ${index + 1}`,
    km: item.kilometros ?? item.km ?? 0,
  }));

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      <aside className="fixed left-0 top-0 z-20 flex h-full min-h-screen w-52 shrink-0 flex-col bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-700 px-4 py-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500">
            <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="1" y="3" width="15" height="13" rx="1" />
              <path d="M16 8h4l3 5v4h-7V8z" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-white">NANU TECH</p>
            <p className="text-xs text-slate-400">Gestion de Flota</p>
          </div>
        </div>

        <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-4">
          {adminNavItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === ADMIN_DASHBOARD_HOME}
              className={({ isActive }) => adminNavLinkClassName(isActive, item.accentWhenActive)}
            >
              <span className="shrink-0 text-current">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <AdminSidebarSession />
      </aside>

      <div className="ml-52 flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-start justify-between border-b border-gray-200 bg-white px-8 py-4">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Dashboard Admin</h1>
            <p className="text-sm text-gray-500">{fechaActual}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Ultima actualizacion</p>
            <p className="text-sm font-semibold text-gray-800">{horaActual}</p>
          </div>
        </header>

        <main className="flex-1 px-8 py-6">
          <div className="mb-1 flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Dashboard Administrativo</h2>
              <p className="mt-0.5 text-sm text-gray-500">Resumen operativo de flota, jornadas, contratos y alertas</p>
            </div>
            <div className="mt-1 text-right">
              <p className="text-xs text-gray-400">Fuente</p>
              <p className="text-xs font-semibold text-green-600">Backend operativo</p>
            </div>
          </div>

          {loading ? (
            <p className="mt-8 text-slate-500">Cargando dashboard...</p>
          ) : loadError ? (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700">
              {loadError}
            </div>
          ) : (
            <>
              <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <KpiCard
                  label="Total Camiones"
                  value={formatNumber(totalCamiones)}
                  helper={`${formatNumber(camionesEnUso)} en uso | ${formatNumber(camionesDisponibles)} disponibles`}
                  tone="blue"
                  icon="T"
                />
                <KpiCard
                  label="Contratos Activos"
                  value={formatNumber(contratosActivosKpi)}
                  helper={`${formatNumber(contratosTotales)} visibles | ${formatNumber(contratosPorExpirar)} por expirar`}
                  tone="green"
                  icon="C"
                />
                <KpiCard
                  label="Alertas Activas"
                  value={formatNumber(alertasActivasCount)}
                  helper={alertasResumen.length ? alertasResumen.map((g) => `${g.estado || g.tipo}: ${g.total}`).join(", ") : "Sin resumen adicional"}
                  tone="red"
                  icon="!"
                />
                <KpiCard
                  label="Ingresos Estimados"
                  value={`S/. ${formatNumber(ingresosEstimados)}`}
                  helper="Contratos vigentes"
                  tone="purple"
                  icon="S"
                />
              </section>

              <section className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <KpiCard label="Jornadas Completadas" value={formatNumber(jornadasCompletadas)} helper="Cerradas en backend" tone="green" icon="J" />
                <KpiCard label="Jornadas Activas" value={formatNumber(jornadasActivas)} helper="Turnos en proceso" tone="blue" icon="A" />
                <KpiCard label="Horas Totales" value={`${formatNumber(horasTotales)} h`} helper="Horas registradas" tone="purple" icon="H" />
                <KpiCard label="Kilometros Totales" value={formatNumber(kilometrosTotales)} helper="Recorrido registrado" tone="orange" icon="K" />
              </section>

              <section className="mt-6 rounded-lg border border-amber-200 border-l-4 border-l-amber-500 bg-white p-5">
                <h3 className="font-bold text-amber-700">Contratos por expirar</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {contratosPorExpirar > 0
                    ? `${formatNumber(contratosPorExpirar)} contratos vencen en los proximos 30 dias.`
                    : "No hay contratos proximos a vencer segun el backend."}
                </p>
              </section>

              <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
                <div className="rounded-lg border border-gray-200 bg-white p-5">
                  <h3 className="mb-4 font-bold text-gray-800">Kilometros por Camion</h3>
                  {kmChartData.length ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={kmChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="km" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyChart message="Sin datos de recorrido registrados." />
                  )}
                </div>

                <div className="rounded-lg border border-gray-200 bg-white p-5">
                  <h3 className="mb-4 font-bold text-gray-800">Estado de Camiones</h3>
                  {estadoCamionesChartData.length ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={estadoCamionesChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="total" fill="#34d399" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyChart message="Sin distribucion de estados disponible." />
                  )}
                </div>
              </section>
            </>
          )}
        </main>

        <footer className="border-t border-gray-200 py-4 text-center text-xs text-gray-400">
          2026 NANU TECH - Sistema de Gestion de Flota de Camiones
        </footer>
      </div>
    </div>
  );
}

export default Dashboard;
