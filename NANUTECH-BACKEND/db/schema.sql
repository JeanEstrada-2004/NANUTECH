CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- NANU TECH MVP schema
-- Alcance: autenticacion, auditoria, conductores de consulta,
-- unidades, contratos, jornadas y alertas operativas.
-- No incluye modulos operativos excluidos del MVP.

CREATE TYPE rol_usuario AS ENUM ('ADMIN', 'GERENTE', 'CHOFER');
CREATE TYPE estado_usuario AS ENUM ('ACTIVO', 'INACTIVO', 'BLOQUEADO', 'PENDIENTE');
CREATE TYPE estado_operacional_conductor AS ENUM ('DISPONIBLE', 'EN_RUTA', 'DESCANSO', 'SUSPENDIDO');
CREATE TYPE categoria_licencia AS ENUM ('A-I', 'A-IIa', 'A-IIb', 'A-IIIa', 'A-IIIb', 'A-IIIc');
CREATE TYPE estado_unidad AS ENUM ('DISPONIBLE', 'EN_JORNADA', 'EN_AUXILIO', 'MANTENIMIENTO', 'INACTIVA');
CREATE TYPE estado_contrato AS ENUM ('BORRADOR', 'VIGENTE', 'VENCIDO', 'SUSPENDIDO', 'CERRADO');
CREATE TYPE tipo_servicio_contrato AS ENUM ('POR_VIAJE', 'POR_HORA', 'POR_TONELADA', 'POR_KM', 'MENSUAL');
CREATE TYPE estado_jornada AS ENUM ('PENDIENTE', 'REGISTRADA', 'EN_PROCESO', 'COMPLETADA', 'CANCELADA');
CREATE TYPE tipo_alerta AS ENUM ('PANICO', 'AUXILIO_MECANICO', 'OBSERVACION');
CREATE TYPE estado_alerta_operativa AS ENUM ('ACTIVA', 'EN_PROCESO', 'RESUELTA', 'FALSA_ALARMA');
CREATE TYPE severidad_alerta AS ENUM ('BAJA', 'MEDIA', 'ALTA', 'CRITICA');
CREATE TYPE estado_asignacion AS ENUM ('ACTIVA', 'FINALIZADA', 'CANCELADA');
CREATE TYPE resultado_auditoria AS ENUM ('EXITOSO', 'FALLIDO');
CREATE TYPE estado_sesion AS ENUM ('ACTIVA', 'CERRADA', 'EXPIRADA');

CREATE TABLE usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cognito_sub TEXT UNIQUE,
  correo TEXT NOT NULL UNIQUE,
  nombres TEXT NOT NULL,
  apellidos TEXT NOT NULL,
  rol rol_usuario NOT NULL,
  telefono TEXT,
  dni TEXT UNIQUE,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  estado estado_usuario NOT NULL DEFAULT 'ACTIVO',
  ultimo_acceso TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE login_intentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  correo TEXT NOT NULL,
  exitoso BOOLEAN NOT NULL DEFAULT FALSE,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  usado BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE sesiones_usuario (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  estado estado_sesion NOT NULL DEFAULT 'ACTIVA',
  refresh_token_hash TEXT,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMP
);

CREATE TABLE auditoria_accesos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  correo TEXT NOT NULL,
  rol rol_usuario,
  accion TEXT NOT NULL DEFAULT 'LOGIN',
  resultado resultado_auditoria NOT NULL,
  ip_address INET,
  user_agent TEXT,
  dispositivo TEXT,
  detalle TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE conductores (
  usuario_id UUID PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  codigo_conductor TEXT UNIQUE,
  estado_operacional estado_operacional_conductor NOT NULL DEFAULT 'DISPONIBLE',
  fecha_ingreso DATE,
  direccion TEXT,
  current_shift_id UUID,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE contactos_emergencia (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conductor_id UUID NOT NULL REFERENCES conductores(usuario_id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  parentesco TEXT,
  telefono TEXT NOT NULL,
  principal BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE licencias_conducir (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conductor_id UUID NOT NULL REFERENCES conductores(usuario_id) ON DELETE CASCADE,
  numero_licencia TEXT NOT NULL UNIQUE,
  categoria categoria_licencia NOT NULL,
  fecha_emision DATE,
  fecha_vencimiento DATE NOT NULL,
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE conductores_historial (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conductor_id UUID NOT NULL REFERENCES conductores(usuario_id) ON DELETE CASCADE,
  accion TEXT NOT NULL,
  detalle TEXT,
  usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE unidades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  placa TEXT NOT NULL UNIQUE,
  marca TEXT NOT NULL,
  modelo TEXT NOT NULL,
  anio INTEGER,
  capacidad_ton NUMERIC(10,2),
  estado estado_unidad NOT NULL DEFAULT 'DISPONIBLE',
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  vin TEXT UNIQUE,
  color TEXT,
  fecha_registro DATE DEFAULT CURRENT_DATE,
  kilometraje_actual NUMERIC(12,2) NOT NULL DEFAULT 0,
  notas TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_unidades_anio CHECK (anio IS NULL OR anio BETWEEN 1990 AND EXTRACT(YEAR FROM CURRENT_DATE)::INT + 1),
  CONSTRAINT chk_unidades_capacidad CHECK (capacidad_ton IS NULL OR capacidad_ton > 0),
  CONSTRAINT chk_unidades_km CHECK (kilometraje_actual >= 0)
);

CREATE TABLE camiones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unidad_id UUID UNIQUE REFERENCES unidades(id) ON DELETE CASCADE,
  placa TEXT NOT NULL UNIQUE,
  marca TEXT NOT NULL,
  modelo TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'disponible',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE asignaciones_conductor_unidad (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conductor_id UUID NOT NULL REFERENCES conductores(usuario_id) ON DELETE CASCADE,
  unidad_id UUID NOT NULL REFERENCES unidades(id) ON DELETE CASCADE,
  fecha_inicio TIMESTAMP NOT NULL DEFAULT NOW(),
  fecha_fin TIMESTAMP,
  estado estado_asignacion NOT NULL DEFAULT 'ACTIVA',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_asignacion_activa UNIQUE (conductor_id, unidad_id, estado)
);

CREATE TABLE contratos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT NOT NULL UNIQUE,
  cliente TEXT NOT NULL,
  ruc TEXT,
  descripcion TEXT,
  tipo_servicio tipo_servicio_contrato,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE,
  tarifa NUMERIC(12,2) NOT NULL DEFAULT 0,
  moneda TEXT NOT NULL DEFAULT 'PEN',
  estado estado_contrato NOT NULL DEFAULT 'VIGENTE',
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_contratos_fechas CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio)
);

CREATE TABLE contrato_rutas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id UUID NOT NULL UNIQUE REFERENCES contratos(id) ON DELETE CASCADE,
  origen TEXT NOT NULL,
  destino TEXT NOT NULL,
  distancia_estimada_km NUMERIC(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE contrato_tarifas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id UUID NOT NULL UNIQUE REFERENCES contratos(id) ON DELETE CASCADE,
  tarifa_base NUMERIC(12,2) NOT NULL DEFAULT 0,
  tarifa_por_km NUMERIC(12,2) NOT NULL DEFAULT 0,
  tarifa_por_hora NUMERIC(12,2) NOT NULL DEFAULT 0,
  tarifa_por_tonelada NUMERIC(12,2) NOT NULL DEFAULT 0,
  tarifa_espera NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_referencial NUMERIC(12,2) NOT NULL DEFAULT 0
);

CREATE TABLE contrato_unidades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id UUID NOT NULL REFERENCES contratos(id) ON DELETE CASCADE,
  unidad_id UUID NOT NULL REFERENCES unidades(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE contratos_historial (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id UUID NOT NULL REFERENCES contratos(id) ON DELETE CASCADE,
  accion TEXT NOT NULL,
  campo TEXT,
  valor_anterior TEXT,
  valor_nuevo TEXT,
  detalle TEXT,
  usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  ip_address INET,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE jornadas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conductor_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  unidad_id UUID NOT NULL REFERENCES unidades(id) ON DELETE RESTRICT,
  contrato_id UUID NOT NULL REFERENCES contratos(id) ON DELETE RESTRICT,
  creado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  fecha_jornada DATE NOT NULL DEFAULT CURRENT_DATE,
  hora_inicio_programada TIMESTAMP,
  hora_fin_programada TIMESTAMP,
  hora_inicio TIMESTAMP,
  hora_fin TIMESTAMP,
  origen TEXT,
  destino TEXT,
  km_estimados NUMERIC(10,2) DEFAULT 0,
  km_recorridos NUMERIC(10,2) DEFAULT 0,
  tipo_carga TEXT,
  peso_carga_ton NUMERIC(10,2),
  observaciones TEXT,
  observacion_admin TEXT,
  estado estado_jornada NOT NULL DEFAULT 'REGISTRADA',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_jornadas_horas CHECK (hora_fin IS NULL OR hora_inicio IS NULL OR hora_fin >= hora_inicio),
  CONSTRAINT chk_jornadas_km CHECK (km_estimados >= 0 AND km_recorridos >= 0)
);

ALTER TABLE conductores
  ADD CONSTRAINT fk_conductores_current_shift
  FOREIGN KEY (current_shift_id) REFERENCES jornadas(id) ON DELETE SET NULL;

CREATE TABLE alertas_jornada (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT NOT NULL UNIQUE,
  jornada_id UUID NOT NULL REFERENCES jornadas(id) ON DELETE CASCADE,
  tipo tipo_alerta NOT NULL,
  estado estado_alerta_operativa NOT NULL DEFAULT 'ACTIVA',
  severidad severidad_alerta NOT NULL DEFAULT 'MEDIA',
  detalle TEXT,
  tipo_falla_mecanica TEXT,
  latitud NUMERIC(10,7),
  longitud NUMERIC(10,7),
  direccion TEXT,
  fecha_hora TIMESTAMP NOT NULL DEFAULT NOW(),
  atendida BOOLEAN NOT NULL DEFAULT FALSE,
  atendida_at TIMESTAMP,
  detalle_resolucion TEXT,
  servicio_tecnico_realizado TEXT,
  telefono_contactado TEXT,
  bloqueo_sos_activo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_alerta_latitud CHECK (latitud IS NULL OR latitud BETWEEN -90 AND 90),
  CONSTRAINT chk_alerta_longitud CHECK (longitud IS NULL OR longitud BETWEEN -180 AND 180)
);

CREATE TABLE alertas_historial (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alerta_id UUID NOT NULL REFERENCES alertas_jornada(id) ON DELETE CASCADE,
  estado_anterior estado_alerta_operativa,
  estado_nuevo estado_alerta_operativa NOT NULL,
  detalle TEXT,
  usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_usuarios_rol ON usuarios(rol);
CREATE INDEX idx_usuarios_estado ON usuarios(estado);
CREATE INDEX idx_sesiones_usuario ON sesiones_usuario(usuario_id);
CREATE INDEX idx_sesiones_estado ON sesiones_usuario(estado);
CREATE INDEX idx_reset_email ON password_reset_tokens(email);
CREATE INDEX idx_auditoria_usuario ON auditoria_accesos(usuario_id);
CREATE INDEX idx_auditoria_fecha ON auditoria_accesos(created_at);
CREATE INDEX idx_conductores_estado ON conductores(estado_operacional);
CREATE INDEX idx_contactos_conductor ON contactos_emergencia(conductor_id);
CREATE INDEX idx_licencias_conductor ON licencias_conducir(conductor_id);
CREATE INDEX idx_unidades_estado ON unidades(estado);
CREATE INDEX idx_unidades_activo ON unidades(activo);
CREATE INDEX idx_camiones_unidad ON camiones(unidad_id);
CREATE INDEX idx_asignaciones_conductor ON asignaciones_conductor_unidad(conductor_id);
CREATE INDEX idx_asignaciones_unidad ON asignaciones_conductor_unidad(unidad_id);
CREATE INDEX idx_contratos_estado ON contratos(estado);
CREATE INDEX idx_contratos_fecha_fin ON contratos(fecha_fin);
CREATE UNIQUE INDEX uq_contrato_unidades_activa
  ON contrato_unidades(contrato_id, unidad_id)
  WHERE activo = TRUE;
CREATE INDEX idx_jornadas_conductor ON jornadas(conductor_id);
CREATE INDEX idx_jornadas_unidad ON jornadas(unidad_id);
CREATE INDEX idx_jornadas_contrato ON jornadas(contrato_id);
CREATE INDEX idx_jornadas_estado ON jornadas(estado);
CREATE INDEX idx_jornadas_fecha ON jornadas(fecha_jornada);
CREATE INDEX idx_alertas_jornada ON alertas_jornada(jornada_id);
CREATE INDEX idx_alertas_tipo ON alertas_jornada(tipo);
CREATE INDEX idx_alertas_estado ON alertas_jornada(estado);
CREATE INDEX idx_alertas_fecha_hora ON alertas_jornada(fecha_hora);

CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tg_usuarios_updated_at
BEFORE UPDATE ON usuarios
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER tg_conductores_updated_at
BEFORE UPDATE ON conductores
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER tg_licencias_updated_at
BEFORE UPDATE ON licencias_conducir
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER tg_unidades_updated_at
BEFORE UPDATE ON unidades
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER tg_camiones_updated_at
BEFORE UPDATE ON camiones
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER tg_contratos_updated_at
BEFORE UPDATE ON contratos
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER tg_jornadas_updated_at
BEFORE UPDATE ON jornadas
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE OR REPLACE FUNCTION fn_sync_camion_before_insert()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.unidad_id IS NULL THEN
    INSERT INTO unidades (placa, marca, modelo, estado, activo, created_at, updated_at)
    VALUES (
      NEW.placa,
      NEW.marca,
      NEW.modelo,
      CASE
        WHEN UPPER(NEW.estado) IN ('DISPONIBLE','EN_JORNADA','EN_AUXILIO','MANTENIMIENTO','INACTIVA')
        THEN UPPER(NEW.estado)::estado_unidad
        ELSE 'DISPONIBLE'::estado_unidad
      END,
      TRUE,
      COALESCE(NEW.created_at, NOW()),
      COALESCE(NEW.updated_at, NOW())
    )
    ON CONFLICT (placa) DO UPDATE
      SET marca = EXCLUDED.marca,
          modelo = EXCLUDED.modelo,
          updated_at = NOW()
    RETURNING id INTO NEW.unidad_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tg_camiones_sync_before_insert
BEFORE INSERT ON camiones
FOR EACH ROW EXECUTE FUNCTION fn_sync_camion_before_insert();

CREATE OR REPLACE FUNCTION fn_sync_unidad_to_camion()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO camiones (unidad_id, placa, marca, modelo, estado, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.placa,
    NEW.marca,
    NEW.modelo,
    LOWER(NEW.estado::TEXT),
    NEW.created_at,
    NEW.updated_at
  )
  ON CONFLICT (placa) DO UPDATE
    SET unidad_id = EXCLUDED.unidad_id,
        marca = EXCLUDED.marca,
        modelo = EXCLUDED.modelo,
        estado = EXCLUDED.estado,
        updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tg_unidades_sync_after_insert
AFTER INSERT ON unidades
FOR EACH ROW EXECUTE FUNCTION fn_sync_unidad_to_camion();

CREATE OR REPLACE VIEW vw_conductores_full AS
SELECT
  u.id,
  u.cognito_sub,
  u.correo,
  u.nombres,
  u.apellidos,
  u.telefono,
  u.dni,
  u.activo,
  u.estado AS estado_usuario,
  c.codigo_conductor,
  c.estado_operacional,
  c.fecha_ingreso,
  c.direccion,
  c.current_shift_id,
  l.numero_licencia,
  l.categoria,
  l.fecha_vencimiento
FROM usuarios u
JOIN conductores c ON c.usuario_id = u.id
LEFT JOIN LATERAL (
  SELECT numero_licencia, categoria, fecha_vencimiento
  FROM licencias_conducir
  WHERE conductor_id = u.id AND activa = TRUE
  ORDER BY fecha_vencimiento DESC
  LIMIT 1
) l ON TRUE
WHERE u.rol = 'CHOFER';

CREATE OR REPLACE VIEW vw_camiones_operativos AS
SELECT
  un.id,
  un.placa,
  un.marca,
  un.modelo,
  un.anio,
  un.capacidad_ton,
  un.estado,
  un.activo,
  un.vin,
  un.color,
  un.fecha_registro,
  un.kilometraje_actual,
  COUNT(j.id) AS jornadas_total,
  COUNT(*) FILTER (WHERE j.estado = 'EN_PROCESO') AS jornadas_activas,
  COALESCE(SUM(j.km_recorridos), 0) AS kilometros_totales
FROM unidades un
LEFT JOIN jornadas j ON j.unidad_id = un.id
GROUP BY un.id;

CREATE OR REPLACE VIEW vw_historial_jornadas_chofer AS
SELECT
  j.id,
  j.conductor_id,
  u.nombres || ' ' || u.apellidos AS conductor,
  j.unidad_id,
  un.placa,
  j.contrato_id,
  c.codigo AS contrato,
  c.cliente,
  j.fecha_jornada,
  j.hora_inicio,
  j.hora_fin,
  j.origen,
  j.destino,
  j.km_recorridos,
  j.observaciones,
  j.estado
FROM jornadas j
JOIN usuarios u ON u.id = j.conductor_id
JOIN unidades un ON un.id = j.unidad_id
JOIN contratos c ON c.id = j.contrato_id;

CREATE OR REPLACE VIEW vw_seguimiento_jornadas AS
SELECT
  j.id,
  j.fecha_jornada,
  u.nombres || ' ' || u.apellidos AS conductor,
  un.placa || ' - ' || un.marca || ' ' || un.modelo AS camion,
  c.codigo AS contrato,
  j.estado,
  j.hora_inicio,
  j.hora_fin,
  j.origen,
  j.destino,
  j.km_estimados,
  j.km_recorridos,
  EXISTS (
    SELECT 1 FROM alertas_jornada a
    WHERE a.jornada_id = j.id AND a.tipo = 'PANICO'
  ) AS tiene_panico,
  EXISTS (
    SELECT 1 FROM alertas_jornada a
    WHERE a.jornada_id = j.id AND a.tipo = 'AUXILIO_MECANICO'
  ) AS tiene_auxilio,
  (SELECT COUNT(*) FROM alertas_jornada a WHERE a.jornada_id = j.id) AS total_alertas
FROM jornadas j
JOIN usuarios u ON u.id = j.conductor_id
JOIN unidades un ON un.id = j.unidad_id
JOIN contratos c ON c.id = j.contrato_id;

CREATE OR REPLACE VIEW vw_alertas_panel AS
SELECT
  a.id,
  a.codigo,
  a.jornada_id,
  a.tipo,
  a.estado,
  a.severidad,
  a.detalle,
  a.tipo_falla_mecanica,
  a.fecha_hora,
  a.latitud,
  a.longitud,
  u.nombres || ' ' || u.apellidos AS conductor,
  u.telefono AS conductor_telefono,
  un.placa AS unidad_placa
FROM alertas_jornada a
JOIN jornadas j ON j.id = a.jornada_id
JOIN usuarios u ON u.id = j.conductor_id
LEFT JOIN unidades un ON un.id = j.unidad_id;

CREATE OR REPLACE VIEW vw_dashboard_resumen AS
SELECT
  (SELECT COUNT(*) FROM unidades WHERE activo = TRUE) AS total_unidades,
  (SELECT COUNT(*) FROM unidades WHERE estado = 'DISPONIBLE' AND activo = TRUE) AS unidades_disponibles,
  (SELECT COUNT(*) FROM unidades WHERE estado = 'EN_JORNADA' AND activo = TRUE) AS unidades_en_jornada,
  (SELECT COUNT(*) FROM unidades WHERE estado = 'MANTENIMIENTO' AND activo = TRUE) AS unidades_mantenimiento,
  (SELECT COUNT(*) FROM contratos WHERE estado = 'VIGENTE' AND activo = TRUE) AS contratos_vigentes,
  (SELECT COUNT(*) FROM jornadas WHERE estado = 'EN_PROCESO') AS jornadas_en_proceso,
  (SELECT COUNT(*) FROM alertas_jornada WHERE estado IN ('ACTIVA','EN_PROCESO')) AS alertas_activas,
  (SELECT COUNT(*) FROM usuarios WHERE rol = 'CHOFER' AND activo = TRUE) AS choferes_activos;
