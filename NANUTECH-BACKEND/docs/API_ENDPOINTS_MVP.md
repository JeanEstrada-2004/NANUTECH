# API Endpoints MVP

Formato comun JSON:

```json
{
  "success": true,
  "message": "Mensaje operativo",
  "data": {}
}
```

Errores comunes:

- `400`: payload invalido, JSON invalido, fechas invalidas o campos requeridos.
- `401`: token ausente, invalido o expirado.
- `403`: rol no autorizado.
- `404`: recurso no encontrado.
- `500`: error interno o configuracion incompleta.

Todas las rutas protegidas esperan:

```text
Authorization: Bearer <accessToken>
```

## Auth

| Metodo | Ruta | Rol | Descripcion | Payload esperado | Respuesta esperada | Errores comunes |
|---|---|---|---|---|---|---|
| POST | `/auth/login` | Publico | Autentica y retorna sesion | `{ "email": "...", "password": "..." }` | `data.user`, `data.session`, `data.role`, `data.nextRoute` | 400, 401, 403, 423, 502 |
| POST | `/auth/forgot-password` | Publico | Inicia recuperacion | `{ "email": "..." }` | Confirmacion de envio/inicio | 400, 502 |
| POST | `/auth/forgot-password/confirm` | Publico | Confirma codigo y nueva password | `{ "email": "...", "code": "...", "newPassword": "..." }` | Confirmacion de cambio | 400, 401, 404, 502 |
| GET | `/auth/me` | Autenticado | Valida sesion actual | Sin body | Perfil, rol y ruta sugerida | 401, 403, 423, 502 |

## Dashboard

| Metodo | Ruta | Rol | Descripcion | Payload esperado | Respuesta esperada | Errores comunes |
|---|---|---|---|---|---|---|
| GET | `/dashboard` | Admin | Dashboard operativo basico | Query opcional | KPIs, alertas, contratos por vencer, graficas basicas | 401, 403, 500 |
| GET | `/dashboard/gerencial` | Admin, gerente | Dashboard gerencial basico | Query `tiempo`, `search` opcional | Indicadores gerenciales y distribuciones | 401, 403, 500 |

## Camiones

| Metodo | Ruta | Rol | Descripcion | Payload esperado | Respuesta esperada | Errores comunes |
|---|---|---|---|---|---|---|
| GET | `/camiones` | Admin | Lista camiones | Query filtros opcionales | Lista de camiones | 400, 401, 403, 500 |
| GET | `/camiones/{id}` | Admin | Detalle de camion | Path `id` | Camion encontrado | 400, 404, 500 |
| POST | `/camiones` | Admin | Registra camion | Ver payload minimo abajo | Camion creado | 400, 500 |
| GET | `/camiones/panel` | Admin | Panel/estado basico | Query `q`, `estado` opcional | KPIs y lista operativa | 400, 500 |
| GET | `/camiones/exportar/csv` | Admin | Exporta CSV | Query filtros opcionales | `text/csv` | 400, 500 |

Payload minimo de camion:

```json
{
  "placa": "ABC-123",
  "marca": "Volvo",
  "modelo": "FH16",
  "anio": 2022,
  "capacidad_ton": 20,
  "vin": "VIN123456789",
  "color": "Blanco",
  "fecha_registro": "2026-06-02",
  "kilometraje_actual": 0,
  "notas": "Unidad disponible para jornadas"
}
```

## Contratos

| Metodo | Ruta | Rol | Descripcion | Payload esperado | Respuesta esperada | Errores comunes |
|---|---|---|---|---|---|---|
| GET | `/contratos/indicadores` | Admin, gerente | Indicadores basicos | Sin body | Totales y distribuciones | 401, 403, 500 |
| GET | `/contratos/vigentes` | Admin, gerente | Contratos vigentes | Sin body | Lista vigente | 401, 403, 500 |
| GET | `/contratos` | Admin, gerente | Lista contratos | Query `q`, `estado`, `page`, `limit`, `order_by` | Lista paginada | 401, 403, 500 |
| POST | `/contratos` | Admin, gerente | Crea contrato | Ver payload minimo abajo | Contrato creado | 400, 401, 403, 500 |
| GET | `/contratos/{id}` | Admin, gerente | Detalle | Path `id` | Contrato, unidades, historial si existe | 400, 401, 403, 404, 500 |
| PUT | `/contratos/{id}` | Admin, gerente | Edita contrato | Campos editables | Contrato actualizado | 400, 401, 403, 404, 500 |
| PUT | `/contratos/{id}/unidades` | Admin, gerente | Asigna unidades | `{ "unidades": ["uuid"] }` o `{ "unidadIds": ["uuid"] }` | Asignacion actualizada | 400, 401, 403, 404, 500 |

Payload minimo de contrato:

```json
{
  "cliente": "Cliente Demo",
  "ruc": "20123456789",
  "descripcion": "Servicio de transporte",
  "tipo_servicio": "POR_VIAJE",
  "fecha_inicio": "2026-06-01",
  "fecha_fin": "2026-12-31",
  "tarifa": 15000,
  "moneda": "PEN",
  "estado": "VIGENTE"
}
```

## Jornadas

| Metodo | Ruta | Rol | Descripcion | Payload esperado | Respuesta esperada | Errores comunes |
|---|---|---|---|---|---|---|
| POST | `/jornadas` | Admin, gerente | Registra jornada | Ver payload minimo abajo | Jornada creada | 400, 401, 403, 500 |
| GET | `/jornadas` | Admin, gerente | Lista jornadas | Query `q`, `conductor_id`, `fecha_desde`, `fecha_hasta` | Lista de jornadas | 400, 401, 403, 500 |
| GET | `/jornadas/exportar` | Admin, gerente | Exporta CSV | Query filtros | `text/csv` | 400, 401, 403, 500 |
| GET | `/jornadas/actual/{conductorId}` | Admin, gerente, chofer | Jornada actual | Path `conductorId` | Jornada actual o vacio controlado | 401, 403, 500 |
| POST | `/jornadas/iniciar` | Admin, gerente, chofer | Inicia turno | `{ "jornada_id": "...", "conductor_id": "..." }` | Jornada en proceso | 400, 401, 403, 500 |
| POST | `/jornadas/finalizar` | Admin, gerente, chofer | Finaliza turno | `{ "jornada_id": "...", "conductor_id": "...", "observaciones": "..." }` | Jornada completada | 400, 401, 403, 500 |
| GET | `/jornadas/historial-gerencial` | Admin, gerente | Historial gerencial | Query filtros | Lista enriquecida | 400, 401, 403, 500 |
| GET | `/jornadas/historial-gerencial/metrics` | Admin, gerente | Metricas historial | Query filtros | KPIs basicos | 401, 403, 500 |
| GET | `/jornadas/alerta/{jornadaId}` | Admin, gerente | Detalle alerta por jornada | Path `jornadaId` | Detalle de alerta | 401, 403, 404, 500 |

Payload minimo de jornada:

```json
{
  "conductor_id": "uuid",
  "unidad_id": "uuid",
  "contrato_id": "uuid",
  "fecha_jornada": "2026-06-02",
  "hora_inicio_programada": "2026-06-02T08:00:00",
  "hora_fin_programada": "2026-06-02T18:00:00",
  "origen": "Lima",
  "destino": "Arequipa",
  "km_estimados": 520,
  "tipo_carga": "Carga general"
}
```

## Alertas

| Metodo | Ruta | Rol | Descripcion | Payload esperado | Respuesta esperada | Errores comunes |
|---|---|---|---|---|---|---|
| GET | `/alertas/indicadores` | Admin, gerente | KPIs alertas | Sin body | Totales y estados | 401, 403, 500 |
| GET | `/alertas/activas` | Admin, gerente | Lista alertas activas | Query `tipo`, `estado` | Alertas activas/en proceso | 401, 403, 500 |
| POST | `/alertas/sos` | Admin, gerente, chofer | Registra SOS | Ver payload abajo | Alerta PANICO | 400, 401, 403, 500 |
| POST | `/alertas/auxilio` | Admin, gerente, chofer | Registra auxilio mecanico | Ver payload abajo | Alerta AUXILIO_MECANICO | 400, 401, 403, 500 |
| PATCH | `/alertas/{id}/resolver` | Admin, gerente | Resuelve alerta | `{ "detalle_resolucion": "...", "servicio_tecnico_realizado": "..." }` | Alerta resuelta | 400, 401, 403, 404, 500 |
| PATCH | `/alertas/{id}/estado` | Admin, gerente | Cambia estado | `{ "estado": "EN_PROCESO" }` o `{ "estado": "RESUELTA" }` | Estado actualizado | 400, 401, 403, 404, 500 |

Payload SOS:

```json
{
  "jornada_id": "uuid",
  "conductor_id": "uuid",
  "latitud": -12.0464,
  "longitud": -77.0428,
  "direccion": "Ubicacion reportada",
  "detalle": "SOS",
  "timestamp_local": "2026-06-02T10:00:00",
  "created_offline": false,
  "event_id_cliente": "cliente-event-id"
}
```

Payload auxilio:

```json
{
  "jornada_id": "uuid",
  "conductor_id": "uuid",
  "tipo_falla_mecanica": "Sobrecalentamiento",
  "detalle": "Detalle del problema",
  "latitud": -12.0464,
  "longitud": -77.0428
}
```

Estos endpoints son usados por el panel web del chofer incluido en este MVP.

## Auditoria

| Metodo | Ruta | Rol | Descripcion | Payload esperado | Respuesta esperada | Errores comunes |
|---|---|---|---|---|---|---|
| GET | `/dashboard/auditoria` | Admin | Lista eventos de acceso | Sin body | Registros de auditoria | 401, 403, 500 |

## Conductores y unidades

| Metodo | Ruta | Rol | Descripcion | Payload esperado | Respuesta esperada | Errores comunes |
|---|---|---|---|---|---|---|
| GET | `/conductores/dashboard/resumen` | Admin | KPIs de conductores | Sin body | Resumen panel | 401, 403, 500 |
| GET | `/conductores/dashboard/listado` | Admin | Listado paginado | Query `busqueda`, `estado`, `disponibilidad`, `page`, `limit` | Filas y paginacion | 401, 403, 500 |
| GET | `/conductores` | Admin | Conductores activos | Sin body | Lista basica | 401, 403, 500 |
| GET | `/conductores/{id}/estadisticas` | Admin | Perfil/estadisticas | Path `id` UUID | Perfil y metricas | 400, 401, 403, 500 |
| GET | `/unidades/disponibles` | Admin, gerente | Unidades para asignar | Sin body | Lista de unidades disponibles | 401, 403, 500 |
