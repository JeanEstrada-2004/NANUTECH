# NANU TECH Backend

Backend serverless del MVP web de gestion operativa de flota.

## Alcance

El MVP backend expone autenticacion, dashboards basicos, camiones, contratos,
jornadas, panel chofer web, alertas, auditoria y conductores en modo consulta.

El alcance oficial esta en:
- `docs/README_MVP_WEB.md`
- `docs/ALCANCE_MVP_WEB.md`
- `docs/MVP_WEB_LOCAL_AWS.md`
- `docs/API_ENDPOINTS_MVP.md`
- `docs/VARIABLES_ENTORNO.md`
- `docs/BASE_DATOS_MVP.md`
- `docs/AUTH_ROLES_COGNITO.md`
- `docs/CHECKLIST_DESPLIEGUE_AWS.md`
- `docs/CHECKLIST_VALIDACION_MVP.md`
- `docs/LIMITACIONES_CONOCIDAS.md`

## Comandos principales

```bash
npm ci
npm run test:mvp
sam validate
```

Para ejecutar la suite completa disponible:

```bash
npm run test:all
```

Para validar el alcance del entregable MVP usar `test:mvp`.

## AWS

`template.yaml` usa Lambda `nodejs24.x` y contiene las rutas del MVP.
Antes de desplegar en una cuenta real se deben configurar parametros, secretos,
RDS, subredes, security groups y CORS segun `docs/MVP_WEB_LOCAL_AWS.md`.
