-- ============================================
-- MIGRACION HISTORICA REEMPLAZADA POR MVP
-- ============================================
--
-- Esta migracion ya no define la arquitectura del proyecto.
-- La fuente canonica para una base nueva es:
--
--   db/schema.sql
--   db/seed.sql
--
-- Se mantiene este archivo como no-op para evitar que `node-pg-migrate`
-- recree estructuras fuera del alcance MVP.

-- migrate:up

SELECT 1;

-- migrate:down

SELECT 1;
