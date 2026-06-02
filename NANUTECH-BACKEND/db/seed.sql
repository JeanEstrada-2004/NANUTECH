-- NANU TECH MVP seed
-- Datos demostrativos solo para autenticacion, auditoria, conductores,
-- unidades, contratos, jornadas y alertas operativas.

TRUNCATE
  alertas_historial,
  alertas_jornada,
  jornadas,
  contratos_historial,
  contrato_unidades,
  contrato_tarifas,
  contrato_rutas,
  contratos,
  asignaciones_conductor_unidad,
  camiones,
  unidades,
  conductores_historial,
  licencias_conducir,
  contactos_emergencia,
  conductores,
  auditoria_accesos,
  sesiones_usuario,
  password_reset_tokens,
  login_intentos,
  usuarios
RESTART IDENTITY CASCADE;

INSERT INTO usuarios (
  id, cognito_sub, correo, nombres, apellidos, rol, telefono, dni, activo, estado, ultimo_acceso
) VALUES
  ('00000000-0000-4000-8000-000000000001', 'seed-admin-001', 'admin@nanutech.pe', 'Andrea', 'Ramos', 'ADMIN', '+51900111001', '70000001', TRUE, 'ACTIVO', NOW() - INTERVAL '2 hours'),
  ('00000000-0000-4000-8000-000000000002', 'seed-gerente-001', 'gerente@nanutech.pe', 'Luis', 'Salazar', 'GERENTE', '+51900111002', '70000002', TRUE, 'ACTIVO', NOW() - INTERVAL '1 day'),
  ('00000000-0000-4000-8000-000000000011', 'seed-chofer-001', 'chofer1@nanutech.pe', 'Carlos', 'Mendoza', 'CHOFER', '+51900111011', '70000011', TRUE, 'ACTIVO', NOW() - INTERVAL '3 hours'),
  ('00000000-0000-4000-8000-000000000012', 'seed-chofer-002', 'chofer2@nanutech.pe', 'Jorge', 'Quispe', 'CHOFER', '+51900111012', '70000012', TRUE, 'ACTIVO', NOW() - INTERVAL '5 hours'),
  ('00000000-0000-4000-8000-000000000013', 'seed-chofer-003', 'chofer3@nanutech.pe', 'Miguel', 'Torres', 'CHOFER', '+51900111013', '70000013', TRUE, 'ACTIVO', NOW() - INTERVAL '2 days');

INSERT INTO conductores (
  usuario_id, codigo_conductor, estado_operacional, fecha_ingreso, direccion
) VALUES
  ('00000000-0000-4000-8000-000000000011', 'CH-001', 'EN_RUTA', '2024-02-10', 'Av. Industrial 120, Lima'),
  ('00000000-0000-4000-8000-000000000012', 'CH-002', 'DISPONIBLE', '2024-03-15', 'Av. Los Heroes 450, Lima'),
  ('00000000-0000-4000-8000-000000000013', 'CH-003', 'DESCANSO', '2024-04-18', 'Jr. Transporte 331, Callao');

INSERT INTO contactos_emergencia (
  conductor_id, nombre, parentesco, telefono, principal
) VALUES
  ('00000000-0000-4000-8000-000000000011', 'Rosa Mendoza', 'Esposa', '+51922111011', TRUE),
  ('00000000-0000-4000-8000-000000000012', 'Ana Quispe', 'Hermana', '+51922111012', TRUE),
  ('00000000-0000-4000-8000-000000000013', 'Maria Torres', 'Madre', '+51922111013', TRUE);

INSERT INTO licencias_conducir (
  conductor_id, numero_licencia, categoria, fecha_emision, fecha_vencimiento, activa
) VALUES
  ('00000000-0000-4000-8000-000000000011', 'Q70000011', 'A-IIIc', '2022-01-05', '2028-01-05', TRUE),
  ('00000000-0000-4000-8000-000000000012', 'Q70000012', 'A-IIIb', '2021-06-10', '2027-06-10', TRUE),
  ('00000000-0000-4000-8000-000000000013', 'Q70000013', 'A-IIIc', '2023-02-12', '2029-02-12', TRUE);

INSERT INTO unidades (
  id, placa, marca, modelo, anio, capacidad_ton, estado, activo, vin, color,
  fecha_registro, kilometraje_actual, notas
) VALUES
  ('00000000-0000-4000-8000-000000000101', 'NT-1001', 'Volvo', 'FH16', 2022, 32.00, 'DISPONIBLE', TRUE, 'VINNT100100000001', 'Blanco', '2025-01-12', 18500, 'Unidad lista para asignacion.'),
  ('00000000-0000-4000-8000-000000000102', 'NT-1002', 'Scania', 'R450', 2021, 28.00, 'DISPONIBLE', TRUE, 'VINNT100200000002', 'Rojo', '2025-02-04', 24680, 'Unidad asignable a contratos vigentes.'),
  ('00000000-0000-4000-8000-000000000103', 'NT-1003', 'Mercedes-Benz', 'Actros', 2023, 30.00, 'EN_JORNADA', TRUE, 'VINNT100300000003', 'Azul', '2025-03-20', 12110, 'Unidad con jornada activa.'),
  ('00000000-0000-4000-8000-000000000104', 'NT-1004', 'Volvo', 'FMX', 2020, 26.00, 'MANTENIMIENTO', TRUE, 'VINNT100400000004', 'Gris', '2025-04-02', 38450, 'Unidad no disponible por revision operativa.');

INSERT INTO asignaciones_conductor_unidad (
  conductor_id, unidad_id, fecha_inicio, estado
) VALUES
  ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000103', NOW() - INTERVAL '6 hours', 'ACTIVA'),
  ('00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000101', NOW() - INTERVAL '10 days', 'ACTIVA');

INSERT INTO contratos (
  id, codigo, cliente, ruc, descripcion, tipo_servicio, fecha_inicio, fecha_fin,
  tarifa, moneda, estado, activo, updated_by
) VALUES
  ('00000000-0000-4000-8000-000000000201', 'CONT-2026-001', 'Distribuidora Andina SAC', '20111111111', 'Traslado regional de carga seca.', 'POR_KM', CURRENT_DATE - INTERVAL '30 days', CURRENT_DATE + INTERVAL '90 days', 12500.00, 'PEN', 'VIGENTE', TRUE, '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000202', 'CONT-2026-002', 'Minerales del Sur SAC', '20222222222', 'Transporte de carga pesada.', 'POR_TONELADA', CURRENT_DATE - INTERVAL '10 days', CURRENT_DATE + INTERVAL '20 days', 18400.00, 'PEN', 'VIGENTE', TRUE, '00000000-0000-4000-8000-000000000002'),
  ('00000000-0000-4000-8000-000000000203', 'CONT-2026-003', 'Retail Norte SAC', '20333333333', 'Servicio de traslado interprovincial.', 'POR_VIAJE', CURRENT_DATE - INTERVAL '120 days', CURRENT_DATE - INTERVAL '5 days', 9800.00, 'PEN', 'VENCIDO', TRUE, '00000000-0000-4000-8000-000000000001');

INSERT INTO contrato_rutas (
  contrato_id, origen, destino, distancia_estimada_km
) VALUES
  ('00000000-0000-4000-8000-000000000201', 'Lima', 'Huancayo', 305.00),
  ('00000000-0000-4000-8000-000000000202', 'Arequipa', 'Moquegua', 228.00),
  ('00000000-0000-4000-8000-000000000203', 'Trujillo', 'Chiclayo', 210.00);

INSERT INTO contrato_tarifas (
  contrato_id, tarifa_base, tarifa_por_km, tarifa_por_hora, tarifa_por_tonelada, tarifa_espera, total_referencial
) VALUES
  ('00000000-0000-4000-8000-000000000201', 2500.00, 32.50, 95.00, 18.00, 150.00, 9912.50),
  ('00000000-0000-4000-8000-000000000202', 3600.00, 48.00, 120.00, 25.00, 180.00, 10944.00),
  ('00000000-0000-4000-8000-000000000203', 2200.00, 28.00, 80.00, 16.00, 120.00, 5880.00);

INSERT INTO contrato_unidades (
  contrato_id, unidad_id, assigned_by, activo
) VALUES
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000001', TRUE),
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-000000000001', TRUE),
  ('00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-000000000002', TRUE);

INSERT INTO contratos_historial (
  contrato_id, accion, campo, valor_anterior, valor_nuevo, detalle, usuario_id, ip_address
) VALUES
  ('00000000-0000-4000-8000-000000000201', 'CREATE', NULL, NULL, NULL, 'Contrato creado para seed MVP.', '00000000-0000-4000-8000-000000000001', '127.0.0.1'),
  ('00000000-0000-4000-8000-000000000202', 'CREATE', NULL, NULL, NULL, 'Contrato creado para seed MVP.', '00000000-0000-4000-8000-000000000002', '127.0.0.1');

INSERT INTO jornadas (
  id, conductor_id, unidad_id, contrato_id, creado_por, fecha_jornada,
  hora_inicio_programada, hora_fin_programada, hora_inicio, hora_fin,
  origen, destino, km_estimados, km_recorridos, tipo_carga, peso_carga_ton,
  observaciones, observacion_admin, estado
) VALUES
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000001', CURRENT_DATE, CURRENT_DATE + TIME '08:00', CURRENT_DATE + TIME '18:00', NOW() - INTERVAL '3 hours', NULL, 'Lima', 'Huancayo', 305.00, 120.00, 'Carga seca', 22.00, 'Jornada en curso sin observaciones criticas.', NULL, 'EN_PROCESO'),
  ('00000000-0000-4000-8000-000000000302', '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000001', CURRENT_DATE + 1, (CURRENT_DATE + 1) + TIME '07:30', (CURRENT_DATE + 1) + TIME '17:30', NULL, NULL, 'Lima', 'Huancayo', 305.00, 0.00, 'Carga seca', 20.00, NULL, NULL, 'REGISTRADA'),
  ('00000000-0000-4000-8000-000000000303', '00000000-0000-4000-8000-000000000013', '00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000002', CURRENT_DATE - 2, (CURRENT_DATE - 2) + TIME '06:00', (CURRENT_DATE - 2) + TIME '14:00', (CURRENT_DATE - 2) + TIME '06:10', (CURRENT_DATE - 2) + TIME '14:25', 'Arequipa', 'Moquegua', 228.00, 231.00, 'Carga pesada', 25.50, 'Entrega completada con retraso menor.', 'Validado por administracion.', 'COMPLETADA');

UPDATE conductores
SET current_shift_id = '00000000-0000-4000-8000-000000000301'
WHERE usuario_id = '00000000-0000-4000-8000-000000000011';

INSERT INTO alertas_jornada (
  id, codigo, jornada_id, tipo, estado, severidad, detalle, tipo_falla_mecanica,
  latitud, longitud, direccion, fecha_hora, atendida, atendida_at,
  detalle_resolucion, servicio_tecnico_realizado, telefono_contactado, bloqueo_sos_activo
) VALUES
  ('00000000-0000-4000-8000-000000000401', 'SOS-SEED-001', '00000000-0000-4000-8000-000000000301', 'PANICO', 'ACTIVA', 'CRITICA', 'SOS generado desde jornada activa.', NULL, -12.046374, -77.042793, 'Centro de Lima', NOW() - INTERVAL '20 minutes', FALSE, NULL, NULL, NULL, NULL, TRUE),
  ('00000000-0000-4000-8000-000000000402', 'AUX-SEED-001', '00000000-0000-4000-8000-000000000303', 'AUXILIO_MECANICO', 'RESUELTA', 'ALTA', 'Auxilio mecanico atendido.', 'Falla de Motor', -16.409047, -71.537451, 'Salida Arequipa', NOW() - INTERVAL '2 days' + INTERVAL '3 hours', TRUE, NOW() - INTERVAL '2 days' + INTERVAL '4 hours', 'Se reviso el motor y se autorizo continuar.', 'Soporte tecnico local', '+51900111013', FALSE),
  ('00000000-0000-4000-8000-000000000403', 'OBS-SEED-001', '00000000-0000-4000-8000-000000000301', 'OBSERVACION', 'EN_PROCESO', 'MEDIA', 'Chofer reporta demora por congestion.', NULL, -12.020000, -77.030000, 'Via Evitamiento', NOW() - INTERVAL '45 minutes', FALSE, NULL, NULL, NULL, NULL, FALSE);

INSERT INTO alertas_historial (
  alerta_id, estado_anterior, estado_nuevo, detalle, usuario_id
) VALUES
  ('00000000-0000-4000-8000-000000000402', 'ACTIVA', 'RESUELTA', 'Auxilio resuelto desde panel admin.', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000403', 'ACTIVA', 'EN_PROCESO', 'Observacion revisada por administrador.', '00000000-0000-4000-8000-000000000001');

INSERT INTO auditoria_accesos (
  usuario_id, correo, rol, accion, resultado, ip_address, user_agent, dispositivo, detalle, created_at
) VALUES
  ('00000000-0000-4000-8000-000000000001', 'admin@nanutech.pe', 'ADMIN', 'LOGIN', 'EXITOSO', '127.0.0.1', 'Seed Browser', 'Web', 'Login seed exitoso.', NOW() - INTERVAL '2 hours'),
  ('00000000-0000-4000-8000-000000000002', 'gerente@nanutech.pe', 'GERENTE', 'LOGIN', 'EXITOSO', '127.0.0.1', 'Seed Browser', 'Web', 'Login seed exitoso.', NOW() - INTERVAL '1 day'),
  (NULL, 'desconocido@nanutech.pe', NULL, 'LOGIN', 'FALLIDO', '127.0.0.1', 'Seed Browser', 'Web', 'Credenciales invalidas.', NOW() - INTERVAL '3 days');

INSERT INTO login_intentos (
  correo, exitoso, ip_address, user_agent, created_at
) VALUES
  ('admin@nanutech.pe', TRUE, '127.0.0.1', 'Seed Browser', NOW() - INTERVAL '2 hours'),
  ('desconocido@nanutech.pe', FALSE, '127.0.0.1', 'Seed Browser', NOW() - INTERVAL '3 days');

INSERT INTO sesiones_usuario (
  usuario_id, estado, refresh_token_hash, ip_address, user_agent, expires_at
) VALUES
  ('00000000-0000-4000-8000-000000000001', 'ACTIVA', 'seed-refresh-admin', '127.0.0.1', 'Seed Browser', NOW() + INTERVAL '7 days'),
  ('00000000-0000-4000-8000-000000000011', 'ACTIVA', 'seed-refresh-chofer', '127.0.0.1', 'Seed Mobile', NOW() + INTERVAL '7 days');

INSERT INTO password_reset_tokens (
  usuario_id, email, token_hash, usado, expires_at
) VALUES
  ('00000000-0000-4000-8000-000000000002', 'gerente@nanutech.pe', 'seed-reset-hash', FALSE, NOW() + INTERVAL '1 hour');

INSERT INTO conductores_historial (
  conductor_id, accion, detalle, usuario_id
) VALUES
  ('00000000-0000-4000-8000-000000000011', 'ASIGNACION_JORNADA', 'Jornada activa asignada para demostracion MVP.', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000012', 'REGISTRO', 'Conductor disponible para nuevas jornadas.', '00000000-0000-4000-8000-000000000001');
