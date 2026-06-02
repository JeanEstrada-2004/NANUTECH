# Checklist Despliegue AWS

Este checklist es para un despliegue inicial/testing/staging. No implica
produccion estable hasta completar seguridad, monitoreo, backups y pruebas de
carga/continuidad.

## Infraestructura

- [ ] Definir region AWS.
- [ ] Crear VPC o validar VPC existente.
- [ ] Crear subredes privadas para Lambda/RDS.
- [ ] Crear Security Group de Lambda.
- [ ] Crear Security Group de RDS permitiendo 5432 desde Lambda.
- [ ] Crear RDS PostgreSQL.
- [ ] Validar conectividad a RDS.
- [ ] Crear Secrets Manager o SSM Parameter Store para secretos.
- [ ] Crear Cognito User Pool si se usa `AUTH_PROVIDER=cognito`.
- [ ] Crear Cognito App Client sin secret si lo consumira frontend publico.

## Base de datos

- [ ] Crear base `nanutech`.
- [ ] Aplicar schema/migracion.
- [ ] Aplicar seed minimo o cargar datos reales de prueba.
- [ ] Crear usuarios internos admin/gerente/chofer.
- [ ] Vincular usuarios Cognito con `usuarios.cognito_sub` o `usuarios.correo`.
- [ ] Confirmar `DB_SSL_ENABLED=true` para RDS.

## Backend SAM

- [ ] Ejecutar `npm ci`.
- [ ] Ejecutar `npm run test:mvp`.
- [ ] Ejecutar `sam validate`.
- [ ] Ejecutar `sam build`.
- [ ] Confirmar runtime `nodejs24.x` aceptado por la cuenta/region.
- [ ] Si la cuenta rechaza `nodejs24.x`, cambiar a runtime Node.js soportado mas reciente y repetir `sam validate`.
- [ ] Desplegar con parametros reales.
- [ ] Confirmar output `ApiEndpoint`.
- [ ] Confirmar logs en CloudWatch.
- [ ] Confirmar CORS con `FrontendUrl` real.

## Frontend

- [ ] Configurar `VITE_API_URL` con `ApiEndpoint`.
- [ ] Configurar remotes de microfrontends o empaquetarlos dentro del shell.
- [ ] Ejecutar `npm run test:mvp`.
- [ ] Ejecutar `npm run type-check`.
- [ ] Ejecutar `npm run build:mvp`.
- [ ] Publicar en Amplify o S3/CloudFront.
- [ ] Configurar redirects SPA si se usa S3/CloudFront.
- [ ] Actualizar CORS backend con URL final.

## Validacion post despliegue

- [ ] `POST /auth/login` admin.
- [ ] `POST /auth/login` gerente.
- [ ] `POST /auth/login` chofer.
- [ ] `GET /auth/me`.
- [ ] Dashboard admin carga desde backend.
- [ ] Dashboard gerencial carga desde backend.
- [ ] Camiones lista/panel/CSV.
- [ ] Contratos lista/crea/detalle/edita/asigna unidades.
- [ ] Jornadas lista/registra/exporta.
- [ ] Chofer web ve jornada actual.
- [ ] Chofer web inicia y finaliza turno.
- [ ] SOS/auxilio se crea y aparece en alertas admin.
- [ ] Admin atiende/resuelve alerta.
- [ ] Auditoria carga.
- [ ] Conductores listado/perfil carga.

## No prometer en esta etapa

- Produccion estable.
- Alta disponibilidad sin evidencia.
- Backups automaticos sin configurar.
- Monitoreo productivo sin alarmas.
- Seguridad productiva sin revision de red, secretos y CORS.
