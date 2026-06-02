# Alcance MVP Web/Backend NANU TECH

Este documento define el alcance visible, auditable y desplegable del MVP de
NANU TECH para gestion operativa de flota.

## Modulos incluidos

| Modulo | Frontend activo | Backend/API | Estado MVP |
|---|---|---|---|
| Auth | `/login`, `/recuperar`, `/recuperar/confirmar` | `/auth/login`, `/auth/forgot-password`, `/auth/forgot-password/confirm`, `/auth/me` | Incluido |
| Roles | Shell + `ProtectedRoute` | Auth local/Cognito + perfil interno | Admin, gerente y chofer |
| Dashboard admin | `/dashboard/admin/dashboard` | `/dashboard` | Basico incluido |
| Dashboard gerencial | `/dashboard/contratos/dashboard`, alias `/dashboard/gerencial` | `/dashboard/gerencial` | Basico incluido |
| Camiones | `/dashboard/admin/camiones` | `/camiones`, `/camiones/{id}`, `/camiones/panel`, `/camiones/exportar/csv` | Basico incluido |
| Contratos | `/dashboard/contratos/*` | `/contratos`, `/contratos/{id}`, `/contratos/{id}/unidades`, `/contratos/indicadores`, `/contratos/vigentes` | Incluido |
| Jornadas | Admin, gerencial y chofer web | `/jornadas`, `/jornadas/exportar`, `/jornadas/actual/{conductorId}`, `/jornadas/iniciar`, `/jornadas/finalizar` | Incluido |
| Panel chofer web | `/dashboard/chofer/*` | Jornadas y alertas de chofer | Incluido |
| Alertas admin | `/dashboard/admin/alertas` | `/alertas/indicadores`, `/alertas/activas`, `/alertas/{id}/resolver`, `/alertas/{id}/estado` | Incluido |
| Auditoria | `/dashboard/admin/auditoria` | `/dashboard/auditoria` | Incluido |
| Conductores consulta | `/dashboard/admin/conductores`, `/dashboard/admin/conductores/:id` | `/conductores/dashboard/resumen`, `/conductores/dashboard/listado`, `/conductores`, `/conductores/{id}/estadisticas` | Consulta/perfil |
| Unidades disponibles | Uso interno en contratos/jornadas | `/unidades/disponibles` | Soporte |

## Rutas web activas

Shell:

- `/login`
- `/recuperar`
- `/recuperar/confirmar`
- `/dashboard/admin/*`
- `/dashboard/gerencial`
- `/dashboard/contratos/*`
- `/dashboard/chofer/*`

Dashboard admin:

- `/dashboard/admin/dashboard`
- `/dashboard/admin/camiones`
- `/dashboard/admin/conductores`
- `/dashboard/admin/conductores/:id`
- `/dashboard/admin/registro-jornada`
- `/dashboard/admin/registro-jornada/nueva`
- `/dashboard/admin/alertas`
- `/dashboard/admin/auditoria`

Contratos/gerencial:

- `/dashboard/contratos`
- `/dashboard/contratos/dashboard`
- `/dashboard/contratos/historial`
- `/dashboard/contratos/seguimiento-jornadas`

## Lambdas activas

- `AuthFunction`
- `DashboardFunction`
- `DashboardGerencialFunction`
- `CamionFunction`
- `ContratoFunction`
- `JornadaFunction`
- `AlertaFunction`
- `AuditoriaFunction`
- `DashboardConductoresFunction`
- `ConductorFunction`
- `UnidadFunction`
- `MigratorFunction`

`MigratorFunction` es soporte tecnico para base de datos, no modulo de negocio.

## Gates de cierre

Backend:

```bash
npm run test:mvp
sam validate
```

Frontend:

```bash
npm run test:mvp
npm run type-check
npm run build:mvp
```
