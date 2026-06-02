# Variables de Entorno

No guardar secretos reales en Git. Para AWS usar Secrets Manager o SSM Parameter
Store y pasarlos como parametros seguros al despliegue.

## Backend local

| Variable | Requerida | Ejemplo | Uso |
|---|---|---|---|
| `NODE_ENV` | Si | `development` | Distingue local/testing/production |
| `LOG_LEVEL` | No | `debug` | Logs diagnosticos |
| `DB_HOST` | Si | `localhost` | Host PostgreSQL |
| `DB_PORT` | Si | `5432` | Puerto PostgreSQL |
| `DB_NAME` | Si | `nanutech` | Base de datos |
| `DB_USER` | Si | `nanutech_user` | Usuario DB |
| `DB_PASSWORD` | Si | `<password>` | Password DB |
| `DB_SSL_ENABLED` | Si | `false` local, `true` RDS | SSL PostgreSQL |
| `DB_SSL_REJECT_UNAUTHORIZED` | No | `true` | Verificacion estricta si se usa CA |
| `AUTH_PROVIDER` | Si | `local` o `cognito` | Seleccion de proveedor |
| `AUTH_TOKEN_SECRET` | Si | `<secret>` | Firma tokens locales; obligatorio en production |
| `SESSION_TIMEOUT_SECONDS` | No | `7200` | Duracion de sesion local |
| `AWS_REGION` | Si si Cognito | `us-east-2` | Region AWS/Cognito |
| `COGNITO_USER_POOL_ID` | Si si Cognito | `<pool-id>` | User Pool |
| `COGNITO_CLIENT_ID` | Si si Cognito | `<client-id>` | App Client |
| `FRONTEND_URL` | Si en CORS | `http://localhost:5173` | Origen frontend |

## Parametros SAM

| Parametro | Requerido | Uso |
|---|---|---|
| `StageName` | Si | `dev`, `testing` o `production` |
| `DBHost` | Si | Host RDS/PostgreSQL |
| `DBUser` | Si | Usuario DB |
| `DBPassword` | Si | Password DB, `NoEcho` |
| `DBName` | Si | Nombre DB |
| `DBPort` | Si | Puerto DB |
| `DBSslEnabled` | Si | SSL para RDS |
| `AuthProvider` | Si | `local` o `cognito` |
| `AuthTokenSecret` | Si | Secreto tokens locales, `NoEcho` |
| `CognitoUserPoolId` | Si si Cognito | User Pool |
| `CognitoClientId` | Si si Cognito | App Client |
| `SessionTimeoutSeconds` | No | Tiempo de sesion |
| `PrivateSubnets` | Si AWS | Subredes privadas Lambda |
| `LambdaSecurityGroup` | Si AWS | SG Lambda con salida a RDS |
| `FrontendUrl` | Si | CORS permitido |

## Frontend web

| Variable | Requerida | Ejemplo local | Uso |
|---|---|---|---|
| `VITE_API_URL` | Si | `http://localhost:3000` | Base URL backend |
| `VITE_DASHBOARD_REMOTE_URL` | Si local/remotes | `http://localhost:3001/assets/remoteEntry.js` | MFE dashboard |
| `VITE_FLOTA_REMOTE_URL` | Si local/remotes | `http://localhost:4173/assets/remoteEntry.js` | MFE chofer web |
| `VITE_CONTRATOS_REMOTE_URL` | Si local/remotes | `http://localhost:4174/assets/remoteEntry.js` | MFE contratos |

En cloud, `VITE_API_URL` debe apuntar al `ApiEndpoint` de SAM. Las URLs remotas
pueden ser relativas si Amplify/S3 empaqueta los MFEs dentro del shell.

## Secretos y placeholders

- `AUTH_TOKEN_SECRET` tiene fallback local solo si `NODE_ENV` no es `production`.
- Las passwords `123456` son usuarios demo/locales, no credenciales productivas.
- `.env.example` usa placeholders; no contiene secretos reales.
- No se encontraron llaves AWS tipo `AKIA` ni claves privadas en el codigo fuente
  revisado fuera de `node_modules`.
