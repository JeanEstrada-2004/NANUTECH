/**
 * @openapi
 * components:
 *   schemas:
 *     CamionInput:
 *       type: object
 *       required:
 *         - placa
 *         - marca
 *         - modelo
 *         - anio
 *         - capacidad_ton
 *         - vin
 *         - color
 *       properties:
 *         placa:
 *           type: string
 *           example: ABC-123
 *         marca:
 *           type: string
 *           example: Volvo
 *         modelo:
 *           type: string
 *           example: FH16
 *         anio:
 *           type: integer
 *           minimum: 1990
 *           example: 2024
 *         capacidad_ton:
 *           type: number
 *           minimum: 0.01
 *           example: 20
 *         vin:
 *           type: string
 *           example: VINVOLVO0001
 *         color:
 *           type: string
 *           example: Blanco
 *         estado:
 *           type: string
 *           enum: [DISPONIBLE, EN_JORNADA, EN_AUXILIO, MANTENIMIENTO, INACTIVA]
 *           default: DISPONIBLE
 *         kilometraje_actual:
 *           type: number
 *           default: 0
 *         fecha_registro:
 *           type: string
 *           format: date
 *         notas:
 *           type: string
 *           nullable: true
 *
 *     CamionResponse:
 *       allOf:
 *         - $ref: '#/components/schemas/CamionInput'
 *         - type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             horas_movimiento:
 *               type: number
 *             horas_detenido:
 *               type: number
 *             horas_totales:
 *               type: number
 *             kilometros_totales:
 *               type: number
 *             activo:
 *               type: boolean
 */

/**
 * @openapi
 * /camiones:
 *   get:
 *     tags: [Camiones]
 *     summary: Listar camiones
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: placa
 *         schema:
 *           type: string
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [TODOS, DISPONIBLE, EN_JORNADA, EN_AUXILIO, MANTENIMIENTO, INACTIVA]
 *     responses:
 *       200:
 *         description: Lista de camiones
 *   post:
 *     tags: [Camiones]
 *     summary: Registrar camion
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CamionInput'
 *     responses:
 *       201:
 *         description: Camion registrado
 *
 * /camiones/{id}:
 *   get:
 *     tags: [Camiones]
 *     summary: Obtener camion por id
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detalle de camion
 *
 * /camiones/panel:
 *   get:
 *     tags: [Camiones]
 *     summary: Obtener panel operativo de camiones
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Resumen operativo de camiones
 *
 * /camiones/exportar/csv:
 *   get:
 *     tags: [Camiones]
 *     summary: Exportar camiones en CSV
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Archivo CSV
 */
