# Limitaciones Conocidas

## AWS

- SAM valida localmente, pero el despliegue productivo requiere validacion de
  cuenta, region, CORS, RDS, Security Groups, subredes, logs, dominio, backups
  y secretos.
- El runtime `nodejs24.x` debe validarse en la cuenta/region objetivo antes del
  despliegue final.

## Pruebas

- `test:mvp` es el gate de alcance MVP.
- `test:all` ejecuta la suite disponible y debe mantenerse alineada antes de
  usarse como gate formal de entrega.

## Datos y seguridad

- Usuarios/passwords demo son solo para local.
- `AUTH_PROVIDER=local` no es autenticacion productiva.
- `AUTH_TOKEN_SECRET` debe definirse con valor seguro en AWS.
- RDS debe ir con SSL y acceso restringido.
- No prometer alta disponibilidad, backups ni monitoreo productivo hasta que
  nube los implemente y evidencie.

## Frontend

- El frontend depende de `VITE_API_URL` correcto.
- Los microfrontends requieren remotes disponibles o empaquetado correcto en
  Amplify/S3.
- Si el backend no esta levantado, pantallas criticas deben mostrar error
  visible.
