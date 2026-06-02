# README MVP Web/Backend NANU TECH

Indice tecnico para entregar y auditar el MVP de NANU TECH.

## Alcance

Este repositorio/carpeta de trabajo cubre:

- Frontend web administrativo, gerencial y chofer web.
- Backend serverless con AWS SAM.
- Base de datos PostgreSQL.
- Auth local para desarrollo y preparacion para Cognito.
- Contratos, camiones, jornadas, alertas, auditoria y conductores de consulta.

## Documentos

| Documento | Proposito |
|---|---|
| `ALCANCE_MVP_WEB.md` | Define modulos incluidos y rutas activas |
| `MVP_WEB_LOCAL_AWS.md` | Guia local y AWS inicial/testing/staging |
| `API_ENDPOINTS_MVP.md` | Contrato operativo de endpoints MVP |
| `VARIABLES_ENTORNO.md` | Variables frontend, backend y SAM |
| `BASE_DATOS_MVP.md` | Motor, scripts, tablas, seed y relaciones |
| `AUTH_ROLES_COGNITO.md` | Auth local, Cognito, roles y permisos |
| `CHECKLIST_DESPLIEGUE_AWS.md` | Checklist para nube nueva |
| `CHECKLIST_VALIDACION_MVP.md` | Checklist QA/manual de entrega |
| `LIMITACIONES_CONOCIDAS.md` | Riesgos y limites operativos |

## Arquitectura resumida

Frontend:

- `NANUTECH-FRONTEND/apps/shell-app`: shell, login, recuperacion, proteccion de rutas.
- `apps/mfe-dashboard`: dashboard admin, camiones, jornadas admin, alertas, auditoria, conductores.
- `apps/mfe-contratos`: dashboard gerencial, contratos, historial/seguimiento de jornadas.
- `apps/mfe-flota`: panel web de chofer.
- `packages/api-client`: cliente Axios compartido.

Backend:

- `NANUTECH-BACKEND/template.yaml`: API Gateway + Lambdas SAM.
- `src/functions/auth-services`: login, recuperacion, sesion, Cognito/local.
- `camion-services`, `contrato-services`, `jornada-services`, `alerta-services`, `dashboard-services`, `auditoria-services`, `conductor-services`, `unidad-services`.
- `db/schema.sql`, `db/seed.sql`: arquitectura y datos MVP canonicos.

## Comandos de cierre

Backend:

```bash
cd NANUTECH-BACKEND
npm run test:mvp
sam validate
```

Frontend:

```bash
cd NANUTECH-FRONTEND
npm run test:mvp
npm run type-check
npm run build:mvp
```

## Estado del repositorio

Las carpetas `NANUTECH-BACKEND` y `NANUTECH-FRONTEND` no dependen de repositorios
Git internos para funcionar. El root `NANUTECH` puede publicarse luego como un
repositorio nuevo si el equipo lo decide.
