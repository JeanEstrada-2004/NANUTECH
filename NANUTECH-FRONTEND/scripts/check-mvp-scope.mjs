import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const read = (relativePath) => readFileSync(resolve(root, relativePath), "utf8");
const errors = [];

const dashboardRoutes = read("apps/mfe-dashboard/src/App.tsx");
const adminNav = read("apps/mfe-dashboard/src/navigation/adminNav.tsx");
const shellRoutes = read("apps/shell-app/src/App.tsx");
const dashboardAdmin = read("apps/mfe-dashboard/src/modules/dashboard-admin/pages/Dashboard.tsx");
const truckCard = read("apps/mfe-dashboard/src/modules/monitoreo-camiones/components/TruckCard.tsx");
const registrationModal = read("apps/mfe-dashboard/src/modules/monitoreo-camiones/components/RegistrationModal.tsx");
const rootTsconfig = read("tsconfig.json");

const forbiddenPaths = [
  "apps/mobile-chofer",
  "apps/mfe-dashboard/src/modules/gps-integration",
  "apps/mfe-dashboard/__tests__/unit/hu08-integracion-gps",
];

for (const relativePath of forbiddenPaths) {
  if (existsSync(resolve(root, relativePath))) {
    errors.push(`Ruta fuera del MVP todavia existe: ${relativePath}`);
  }
}

const forbiddenActivePatterns = [
  ["dashboard routes", dashboardRoutes, /GpsIntegrationPage|path="gps"|dashboard\/admin\/gps/],
  ["admin nav", adminNav, /GPS|Tracking|Combustible|Factur/],
  ["dashboard admin", dashboardAdmin, /MOCK DATA|productividadData|kmData|dashboardData\?\.graficas\?\.gps/],
  ["truck card", truckCard, /GPS|95 km\/h|gps_habilitado/],
  ["registration modal", registrationModal, /Combustible|combustible|GPS|gps/],
  ["root tsconfig", rootTsconfig, /mobile-chofer/],
];

for (const [name, content, pattern] of forbiddenActivePatterns) {
  if (pattern.test(content)) {
    errors.push(`${name} contiene referencias activas fuera del MVP: ${pattern}`);
  }
}

const gerencialRoutes = shellRoutes.match(/path="\/dashboard\/gerencial"/g) || [];
if (gerencialRoutes.length !== 1) {
  errors.push(`shell-app debe tener una sola ruta /dashboard/gerencial; encontradas: ${gerencialRoutes.length}`);
}

const requiredRoutes = [
  "/login",
  "/recuperar",
  "/recuperar/confirmar",
  "/dashboard/admin/*",
  "/dashboard/chofer/*",
  "/dashboard/contratos/*",
];

for (const route of requiredRoutes) {
  if (!shellRoutes.includes(`path="${route}"`)) {
    errors.push(`Falta ruta shell MVP: ${route}`);
  }
}

if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log("Scope MVP frontend validado.");
