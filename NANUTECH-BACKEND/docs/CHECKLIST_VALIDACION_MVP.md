# Checklist Validacion MVP

## Preparacion

- [ ] Backend `.env` configurado.
- [ ] Frontend `.env` configurado.
- [ ] PostgreSQL local/RDS accesible.
- [ ] `node scripts/db-init-local.mjs` ejecutado si es local.
- [ ] `sam validate` exitoso.
- [ ] `npm run test:mvp` backend exitoso.
- [ ] `npm run test:mvp` frontend exitoso.
- [ ] `npm run type-check` frontend exitoso.
- [ ] `npm run build:mvp` frontend exitoso.

## Auth

- [ ] Login admin.
- [ ] Login gerente.
- [ ] Login chofer.
- [ ] Recuperacion de cuenta inicia.
- [ ] Confirmacion de recuperacion local funciona.
- [ ] `/auth/me` responde con usuario, rol y sesion.
- [ ] Rutas protegidas redirigen si no hay token.
- [ ] Roles no autorizados no acceden a modulos ajenos.

## Admin web

- [ ] Dashboard admin carga sin mocks silenciosos.
- [ ] Camiones lista.
- [ ] Camion se registra.
- [ ] Panel basico de camiones carga.
- [ ] CSV camiones descarga.
- [ ] Registro/listado de jornadas funciona.
- [ ] CSV jornadas descarga.
- [ ] Alertas activas cargan.
- [ ] Alerta puede pasar a en proceso/resuelta.
- [ ] Auditoria carga.
- [ ] Conductores listado carga.
- [ ] Perfil de conductor carga.

## Gerente web

- [ ] Dashboard gerencial carga.
- [ ] Contratos lista.
- [ ] Contrato se crea.
- [ ] Contrato detalle carga.
- [ ] Contrato se edita.
- [ ] Unidades se asignan a contrato.
- [ ] Historial de jornadas carga si hay datos.
- [ ] Seguimiento de jornadas carga.

## Chofer web

- [ ] Panel chofer carga.
- [ ] Jornada actual se visualiza.
- [ ] Inicio de turno funciona.
- [ ] Fin de turno funciona.
- [ ] Observaciones se envian si la UI las solicita.
- [ ] SOS/auxilio se registra.
- [ ] SOS/auxilio aparece en alertas admin.

## Cloud

- [ ] CORS acepta el dominio frontend.
- [ ] API Gateway responde HTTPS.
- [ ] Lambda tiene salida a RDS.
- [ ] RDS no expone secretos en logs.
- [ ] CloudWatch recibe logs.
- [ ] Cognito funciona si `AUTH_PROVIDER=cognito`.
- [ ] Frontend usa `VITE_API_URL` cloud.

## Evidencia recomendada

- [ ] Captura login admin.
- [ ] Captura dashboard admin.
- [ ] Captura dashboard gerencial.
- [ ] Captura camiones.
- [ ] Captura contratos.
- [ ] Captura jornadas.
- [ ] Captura panel chofer.
- [ ] Captura alertas.
- [ ] Captura auditoria.
- [ ] Captura comandos de validacion.
