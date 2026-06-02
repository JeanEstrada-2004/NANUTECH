# Autenticacion, Roles y Cognito

## Providers

El backend soporta dos modos:

- `AUTH_PROVIDER=local`: fallback para desarrollo/demo.
- `AUTH_PROVIDER=cognito`: Cognito valida identidad y PostgreSQL resuelve perfil,
  rol y estado interno.

Si `AUTH_PROVIDER=cognito` no tiene `COGNITO_USER_POOL_ID` y
`COGNITO_CLIENT_ID`, el backend cae a modo local.

## Login

`POST /auth/login` recibe:

```json
{
  "email": "admin@nanutech.com",
  "password": "123456"
}
```

Respuesta esperada:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@nanutech.com",
      "nombres": "Jimena",
      "apellidos": "Rodriguez",
      "role": "admin",
      "estado": "ACTIVO"
    },
    "session": {
      "provider": "local",
      "accessToken": "token",
      "tokenType": "Bearer",
      "expiresIn": 7200,
      "expiresAt": "2026-06-02T12:00:00.000Z",
      "idleTimeoutSeconds": 7200
    },
    "role": "admin",
    "nextRoute": "/dashboard/admin"
  }
}
```

## Perfil interno

En modo Cognito:

1. Cognito autentica usuario/password.
2. El backend obtiene `sub` y `email`.
3. PostgreSQL busca usuario primero por `cognito_sub`.
4. Si no encuentra, busca por `correo`.
5. Si encuentra por correo y `cognito_sub` esta vacio/placeholder, lo vincula.
6. El rol final sale de PostgreSQL, no de Cognito.
7. El estado interno (`ACTIVO`, `INACTIVO`, `BLOQUEADO`) sale de PostgreSQL.

## Roles

| Rol interno | Uso frontend | Permisos MVP |
|---|---|---|
| `admin` / `ADMIN` | `/dashboard/admin/*` | Dashboard admin, camiones, jornadas admin, alertas, auditoria, conductores, contratos como soporte |
| `gerente` / `GERENTE` | `/dashboard/contratos/*` | Dashboard gerencial, contratos, jornadas gerenciales, unidades disponibles |
| `chofer` / `CHOFER` | `/dashboard/chofer/*` | Jornada actual propia, iniciar/finalizar turno, SOS/auxilio |

## Validacion de rol por modulo

| Modulo | Roles |
|---|---|
| Auth login/recuperacion | Publico |
| `/auth/me` | Autenticado |
| Dashboard admin | Admin |
| Dashboard gerencial | Admin, gerente |
| Camiones | Admin |
| Contratos | Admin, gerente |
| Jornadas admin/listado/export | Admin, gerente |
| Jornada actual/iniciar/finalizar | Admin, gerente, chofer; chofer solo su jornada |
| Alertas admin | Admin, gerente |
| SOS/auxilio | Admin, gerente, chofer |
| Auditoria | Admin |
| Conductores consulta | Admin |
| Unidades disponibles | Admin, gerente |

## Frontend

El shell guarda en `localStorage`:

- `nanutech_token`
- `nanutech_id_token`
- `nanutech_user`
- `nanutech_role`
- `nanutech_expires_at`

`ProtectedRoute` verifica token, expiracion y rol permitido para redirigir.

## Variables necesarias

Local:

```text
AUTH_PROVIDER=local
AUTH_TOKEN_SECRET=<secret-local>
SESSION_TIMEOUT_SECONDS=7200
```

Cognito:

```text
AUTH_PROVIDER=cognito
COGNITO_USER_POOL_ID=<pool-id>
COGNITO_CLIENT_ID=<client-id>
AWS_REGION=<region>
AUTH_TOKEN_SECRET=<secret>
DB_HOST=<host>
DB_USER=<user>
DB_PASSWORD=<password>
DB_NAME=nanutech
DB_PORT=5432
```

## Secretos

- No usar `local-development-only-change-me` en nube.
- `AUTH_TOKEN_SECRET` es obligatorio si `NODE_ENV=production`.
- `DB_PASSWORD`, `AUTH_TOKEN_SECRET` y credenciales Cognito deben vivir en
  Secrets Manager, SSM Parameter Store o variables protegidas del entorno.

## Pruebas auth

```bash
node scripts/smoke-auth-local.mjs --mode=local
node scripts/smoke-auth-local.mjs --mode=cognito
```

El modo `cognito` del smoke test mockea Cognito y valida el flujo backend con
PostgreSQL local. Para nube se debe probar contra un User Pool real.
