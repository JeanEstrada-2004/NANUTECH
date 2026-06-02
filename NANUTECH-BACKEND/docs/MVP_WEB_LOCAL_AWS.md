# MVP Web/Backend NANU TECH - Guia Local y AWS

Esta guia resume como levantar y desplegar el MVP web/backend. Para detalle de
alcance, endpoints, variables, base de datos y roles, usar:

- `docs/README_MVP_WEB.md`
- `docs/ALCANCE_MVP_WEB.md`
- `docs/API_ENDPOINTS_MVP.md`
- `docs/VARIABLES_ENTORNO.md`
- `docs/BASE_DATOS_MVP.md`
- `docs/AUTH_ROLES_COGNITO.md`

## Requisitos previos

- Node.js compatible con los paquetes del proyecto.
- npm.
- PostgreSQL local o RDS PostgreSQL.
- AWS SAM CLI.
- Docker si se ejecuta `sam local start-api`.
- Cuenta AWS solo para despliegue cloud.

## Backend local

1. Instalar dependencias:

```bash
cd NANUTECH-BACKEND
npm ci
```

2. Crear `.env` desde `.env.example` y ajustar `DB_*`:

```bash
cp .env.example .env
```

En PowerShell se pueden exportar variables asi:

```powershell
$env:NODE_ENV="development"
$env:DB_HOST="localhost"
$env:DB_PORT="5432"
$env:DB_NAME="nanutech"
$env:DB_USER="nanutech_user"
$env:DB_PASSWORD="<password-local>"
$env:DB_SSL_ENABLED="false"
$env:AUTH_PROVIDER="local"
$env:AUTH_TOKEN_SECRET="<secret-local-no-productivo>"
$env:SESSION_TIMEOUT_SECONDS="7200"
```

3. Inicializar base local:

```bash
node scripts/db-init-local.mjs
```

Usar `--no-reset` si no se quiere limpiar el esquema:

```bash
node scripts/db-init-local.mjs --no-reset
```

4. Validar SAM:

```bash
sam validate
sam build
```

5. Levantar API local con SAM:

```bash
sam local start-api --parameter-overrides StageName=dev DBHost=host.docker.internal DBUser=nanutech_user DBPassword=<password-local> DBName=nanutech DBPort=5432 AuthProvider=local AuthTokenSecret=<secret-local-no-productivo> DBSslEnabled=false FrontendUrl=http://localhost:5173 PrivateSubnets=subnet-local-a,subnet-local-b LambdaSecurityGroup=sg-local
```

Nota: los valores `PrivateSubnets` y `LambdaSecurityGroup` son requeridos por el
template. En local pueden actuar como placeholders si SAM no crea recursos VPC,
pero en AWS deben ser IDs reales.

## Frontend local

1. Instalar dependencias:

```bash
cd NANUTECH-FRONTEND
npm ci
```

2. Crear `.env` desde `.env.example`:

```bash
cp .env.example .env
```

Valores locales:

```text
VITE_API_URL=http://localhost:3000
VITE_DASHBOARD_REMOTE_URL=http://localhost:3001/assets/remoteEntry.js
VITE_FLOTA_REMOTE_URL=http://localhost:4173/assets/remoteEntry.js
VITE_CONTRATOS_REMOTE_URL=http://localhost:4174/assets/remoteEntry.js
```

3. Levantar ecosistema web:

```bash
npm run start:ecosystem
```

Puertos:

- Shell: `http://localhost:5173`
- Dashboard admin MFE: `http://localhost:3001`
- Chofer web MFE: `http://localhost:4173`
- Contratos/gerencial MFE: `http://localhost:4174`
- Backend/SAM: `http://localhost:3000`

## Usuarios de prueba

Modo auth local:

- `admin@nanutech.com` / `123456`
- `gerente@nanutech.com` / `123456`
- `chofer@nanutech.com` / `123456`
- Tambien existen aliases locales `test@test.com`, `gerente@test.com` y `chofer@test.com`.

Estos usuarios son solo para desarrollo/demo. En Cognito se deben crear usuarios
reales y vincularlos con la tabla `usuarios`.

## Smoke test local

Backend auth:

```bash
node scripts/smoke-auth-local.mjs --mode=local
```

Con PostgreSQL local y Cognito mockeado:

```bash
node scripts/smoke-auth-local.mjs --mode=cognito
```

Smoke manual minimo:

1. Login admin.
2. `GET /auth/me`.
3. Dashboard admin.
4. Camiones panel y CSV.
5. Contratos listar/crear/detalle.
6. Jornadas listar/registrar/iniciar/finalizar.
7. Login chofer y panel chofer web.
8. SOS/auxilio y visibilidad en alertas admin.
9. Auditoria.
10. Conductores listado/perfil.

## AWS inicial/testing/staging

Servicios sugeridos:

- API Gateway REST.
- Lambda con SAM.
- RDS PostgreSQL.
- Cognito User Pool y App Client si se usa auth real.
- Amplify Hosting o S3 + CloudFront para frontend.
- CloudWatch Logs.
- Secrets Manager o SSM Parameter Store para secretos.

Orden recomendado:

1. Crear VPC, subredes privadas y Security Groups.
2. Crear RDS PostgreSQL y validar conectividad.
3. Crear/validar Cognito si `AUTH_PROVIDER=cognito`.
4. Cargar schema/seed o migraciones de base.
5. Desplegar backend SAM con parametros reales.
6. Configurar CORS con la URL real del frontend.
7. Compilar frontend con `VITE_API_URL` apuntando al `ApiEndpoint`.
8. Publicar frontend en Amplify o S3/CloudFront.
9. Ejecutar checklist post despliegue.

Ejemplo SAM:

```bash
sam build
sam deploy --parameter-overrides StageName=dev AuthProvider=local DBHost=<rds-endpoint> DBUser=<db-user> DBPassword=<db-password> DBName=nanutech DBPort=5432 DBSslEnabled=true AuthTokenSecret=<jwt-secret> PrivateSubnets=<subnet-a>,<subnet-b> LambdaSecurityGroup=<sg-id> FrontendUrl=<frontend-url>
```

## Runtime Lambda

El template usa `nodejs24.x`. Segun la documentacion oficial de AWS Lambda,
`nodejs24.x` aparece como runtime soportado. Antes de desplegar, el responsable
de nube debe validar que la cuenta, region y version de SAM/CloudFormation del
entorno objetivo lo acepten. Si ese entorno lo rechaza, cambiar temporalmente al
runtime Node.js soportado mas reciente por la cuenta, por ejemplo `nodejs22.x`,
ejecutar `sam validate` y dejar el ajuste documentado. No usar runtimes
deprecados.

Referencia AWS: https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html

## Validaciones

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

`test:all` debe mantenerse alineado con el alcance MVP antes de usarse como
gate formal de entrega.

## Limitaciones que no deben prometerse

- AWS queda preparado para despliegue inicial/testing/staging, no garantizado
  como produccion estable sin validacion real de cuenta, seguridad, CORS, RDS,
  dominios, backups, monitoreo y secretos.
