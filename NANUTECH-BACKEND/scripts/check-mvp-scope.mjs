import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const read = (relativePath) => readFileSync(resolve(root, relativePath), "utf8");
const errors = [];

const template = read("template.yaml");
const forbiddenPaths = [
  "src/functions/gps-services",
  "__tests__/unit/gps-services",
  "security-owasp",
  "security_owasp",
];

for (const relativePath of forbiddenPaths) {
  if (existsSync(resolve(root, relativePath))) {
    errors.push(`Ruta fuera del MVP todavia existe: ${relativePath}`);
  }
}

const dbFiles = [
  "db/schema.sql",
  "db/schema.mjs",
  "db/seed.sql",
  "db/seed.mjs",
  "db/seed/seed.sql",
];

const requiredPaths = [
  "/auth/login",
  "/auth/forgot-password",
  "/auth/forgot-password/confirm",
  "/auth/me",
  "/dashboard",
  "/dashboard/gerencial",
  "/camiones",
  "/camiones/panel",
  "/camiones/exportar/csv",
  "/contratos",
  "/contratos/{id}",
  "/contratos/{id}/unidades",
  "/jornadas",
  "/jornadas/exportar",
  "/jornadas/actual/{conductorId}",
  "/jornadas/iniciar",
  "/jornadas/finalizar",
  "/alertas/activas",
  "/alertas/sos",
  "/alertas/auxilio",
  "/alertas/{id}/resolver",
  "/alertas/{id}/estado",
  "/dashboard/auditoria",
  "/conductores/dashboard/resumen",
  "/conductores/dashboard/listado",
  "/unidades/disponibles",
];

for (const path of requiredPaths) {
  if (!template.includes(`Path: ${path}`)) {
    errors.push(`Falta ruta MVP en template.yaml: ${path}`);
  }
}

const forbiddenTemplatePatterns = [
  /GpsFunction\b/,
  /Path:\s*\/gps\b/,
  /Path:\s*\/gps\//,
  /GPS_SPEED_LIMIT_KMH/,
];

for (const pattern of forbiddenTemplatePatterns) {
  if (pattern.test(template)) {
    errors.push(`template.yaml expone una funcionalidad fuera del MVP: ${pattern}`);
  }
}

const forbiddenDbPatterns = [
  /gps_dispositivos/i,
  /gps_importaciones/i,
  /gps_registros/i,
  /gps_eventos/i,
  /ubicaciones_jornada/i,
  /combustible_registros/i,
  /camion_mantenimientos/i,
  /tipo_combustible/i,
  /gps_habilitado/i,
  /gps_device/i,
  /ultima_fecha_mantenimiento/i,
  /proxima_fecha_mantenimiento/i,
  /vw_tracking_gps/i,
];

for (const dbFile of dbFiles) {
  const content = read(dbFile);
  for (const pattern of forbiddenDbPatterns) {
    if (pattern.test(content)) {
      errors.push(`${dbFile} contiene una tabla, vista o columna fuera del MVP: ${pattern}`);
    }
  }
}

if (!/Runtime:\s*nodejs24\.x/.test(template)) {
  errors.push("template.yaml debe usar Runtime nodejs24.x para el MVP validado con SAM local.");
}

const requiredDocs = [
  "docs/README_MVP_WEB.md",
  "docs/ALCANCE_MVP_WEB.md",
  "docs/MVP_WEB_LOCAL_AWS.md",
  "docs/API_ENDPOINTS_MVP.md",
  "docs/VARIABLES_ENTORNO.md",
  "docs/BASE_DATOS_MVP.md",
  "docs/AUTH_ROLES_COGNITO.md",
  "docs/CHECKLIST_DESPLIEGUE_AWS.md",
  "docs/CHECKLIST_VALIDACION_MVP.md",
  "docs/LIMITACIONES_CONOCIDAS.md",
];

for (const doc of requiredDocs) {
  if (!existsSync(resolve(root, doc))) {
    errors.push(`Falta documento requerido: ${doc}`);
  }
}

if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log("Scope MVP backend/SAM validado.");
