# Base de Datos MVP

## Fuente canonica

La arquitectura de base para el MVP se debe tomar desde:

- `db/schema.sql`
- `db/seed.sql`

Los archivos `db/schema.mjs` y `db/seed.mjs` solo exportan esos SQL para scripts
Node. No contienen una segunda version del modelo.

Inicializacion local:

```bash
node scripts/db-init-local.mjs
```

## Alcance

El schema y el seed actuales son MVP-only. Incluyen solo autenticacion,
auditoria, conductores de consulta, unidades/camiones, contratos, jornadas y
alertas operativas. `MANTENIMIENTO` se conserva solo como estado basico de una
unidad.

## Tablas principales

| Area | Tablas |
|---|---|
| Auth y auditoria | `usuarios`, `login_intentos`, `password_reset_tokens`, `sesiones_usuario`, `auditoria_accesos` |
| Conductores de consulta | `conductores`, `contactos_emergencia`, `licencias_conducir`, `conductores_historial` |
| Unidades/camiones | `unidades`, `camiones`, `asignaciones_conductor_unidad` |
| Contratos | `contratos`, `contrato_rutas`, `contrato_tarifas`, `contrato_unidades`, `contratos_historial` |
| Jornadas | `jornadas` |
| Alertas | `alertas_jornada`, `alertas_historial` |

## Vistas

- `vw_conductores_full`
- `vw_camiones_operativos`
- `vw_historial_jornadas_chofer`
- `vw_seguimiento_jornadas`
- `vw_alertas_panel`
- `vw_dashboard_resumen`

## Relaciones principales

- `usuarios` define identidad interna, rol y estado.
- `conductores.usuario_id` referencia a `usuarios.id`.
- `unidades` representa la unidad operativa base.
- `camiones.unidad_id` complementa el catalogo operativo de unidades.
- `asignaciones_conductor_unidad` vincula conductor y unidad.
- `contratos` tiene rutas, tarifas, unidades asignadas e historial.
- `jornadas` vincula conductor, unidad, contrato y usuario creador.
- `alertas_jornada` vincula SOS, auxilio y observaciones con jornadas.
- `auditoria_accesos` registra eventos de acceso.

## Datos seed

El seed crea datos minimos para navegar el MVP:

1. Un usuario `ADMIN`, un `GERENTE` y tres `CHOFER`.
2. Conductores vinculados a usuarios chofer.
3. Unidades disponibles, en jornada y en estado basico de mantenimiento.
4. Contratos vigentes y vencidos.
5. Jornadas registrada, en proceso y completada.
6. Alertas operativas de ejemplo.
7. Auditoria, sesiones e intento fallido de login para pantallas admin.

## Consideraciones RDS

- En local usar `DB_SSL_ENABLED=false`.
- En RDS normalmente usar `DB_SSL_ENABLED=true`.
- Para validacion estricta de certificado usar `DB_SSL_REJECT_UNAUTHORIZED=true`
  y configurar CA si aplica.
- Validar Security Group Lambda -> RDS puerto `5432`.
- No exponer RDS publicamente salvo entorno de prueba controlado.

## Nota sobre migraciones historicas

`db/migrations/1775537760192_sprint1-database.sql` queda como marcador historico
no operativo. No debe usarse como fuente de arquitectura MVP. Para una base
nueva, aplicar `db/schema.sql` y luego `db/seed.sql`.
