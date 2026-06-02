# Reporte de Validacion BD y Endpoints MVP

Este reporte reemplaza el inventario historico del Sprint 1. Para el MVP actual,
la fuente de arquitectura es:

- `db/schema.sql`
- `db/seed.sql`
- `docs/BASE_DATOS_MVP.md`
- `docs/API_ENDPOINTS_MVP.md`

## Estado actual

El modelo de base esta reducido al alcance MVP:

- Auth y recuperacion de cuenta.
- Auditoria de accesos.
- Conductores como consulta/listado/perfil.
- Unidades/camiones con estado operativo basico.
- Contratos con rutas, tarifas simples, unidades e historial.
- Jornadas con registro, inicio, finalizacion, exportacion y observaciones.
- Alertas operativas: SOS, auxilio mecanico y observacion.

## Endpoints MVP

La lista vigente de endpoints, payloads y roles esta en
`docs/API_ENDPOINTS_MVP.md`. El gate automatizado `npm run test:mvp` valida que
las rutas principales sigan expuestas en `template.yaml`.

## Validacion recomendada

1. Ejecutar `node scripts/db-init-local.mjs`.
2. Ejecutar `npm run test:mvp`.
3. Ejecutar `sam validate`.
4. Validar manualmente login, dashboard, camiones, contratos, jornadas, alertas,
   auditoria y conductores de consulta.

Este archivo ya no debe usarse para dibujar una arquitectura historica anterior.
