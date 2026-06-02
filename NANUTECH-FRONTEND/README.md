# NANU TECH Frontend

Frontend web federado del MVP de gestion operativa de flota.

## Aplicaciones web MVP

- `apps/shell-app`: login, recuperacion y enrutamiento por rol.
- `apps/mfe-dashboard`: dashboard admin, camiones, jornadas, alertas, auditoria y conductores consulta.
- `apps/mfe-contratos`: dashboard gerencial, contratos, seguimiento e historial de jornadas.
- `apps/mfe-flota`: panel web del chofer.

## Comandos principales

```bash
npm ci
npm run test:mvp
npm run type-check
npm run build:mvp
npm run start:ecosystem
```

La web local corre en `http://localhost:5173`.
El backend local esperado es `http://localhost:3000` mediante `VITE_API_URL`.
