import db from "../../shared/config/database.mjs";

function normalizeEstadoFilter(estado) {
  if (!estado) return null;

  const value = String(estado).trim().toUpperCase();

  if (value === "TODOS") return null;
  if (value === "EN_USO") return "EN_JORNADA";

  return value;
}

function getActivoCondition(columns) {
  return columns.has("activo") ? "u.activo = TRUE" : "TRUE";
}

function buildUnidadFilters(filters = {}, columns = new Set()) {
  const conditions = [getActivoCondition(columns)];
  const params = [];

  if (filters.placa) {
    params.push(`%${String(filters.placa).trim()}%`);
    conditions.push(`u.placa ILIKE $${params.length}`);
  }

  const estado = normalizeEstadoFilter(filters.estado);

  if (estado) {
    params.push(estado);
    conditions.push(`u.estado = $${params.length}`);
  }

  return {
    whereClause: `WHERE ${conditions.join(" AND ")}`,
    params,
  };
}

async function getExistingColumns(tableName) {
  try {
    const result = await db.query(
      `
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = $1
      `,
      [tableName],
    );

    return new Set(result.rows.map((row) => row.column_name));
  } catch (error) {
    console.warn(
      `No se pudo obtener columnas de tabla ${tableName}:`,
      error.message,
    );
    return new Set();
  }
}

function columnOrNull(columns, columnName, alias, type = "text") {
  if (columns.has(columnName)) {
    return `u.${columnName} AS ${alias}`;
  }

  return `NULL::${type} AS ${alias}`;
}

function columnOrDefault(columns, columnName, alias, defaultExpression) {
  if (columns.has(columnName)) {
    return `u.${columnName} AS ${alias}`;
  }

  return `${defaultExpression} AS ${alias}`;
}

function getUnidadSelectFields(columns) {
  return `
    u.id,
    u.placa,
    u.marca,
    u.modelo,
    ${columnOrNull(columns, "anio", "anio", "int")},
    ${columnOrNull(columns, "capacidad_ton", "capacidad_ton", "numeric")},
    u.estado,
    ${columnOrNull(columns, "vin", "vin", "text")},
    ${columnOrNull(columns, "color", "color", "text")},
    ${columnOrNull(columns, "fecha_registro", "fecha_registro", "date")},
    ${columnOrDefault(columns, "kilometraje_actual", "kilometraje_actual", "0::numeric")},
    ${columnOrDefault(columns, "activo", "activo", "true")}
  `;
}

function getOperationalSelectFields() {
  return `
    0::float AS horas_movimiento,
    0::float AS horas_detenido,
    0::float AS horas_totales,
    COALESCE(u.kilometraje_actual, 0)::float AS kilometros_totales
  `;
}

export class CamionRepository {
  async getAll(filters = {}) {
    try {
      const columns = await getExistingColumns("unidades");
      const { whereClause, params } = buildUnidadFilters(filters, columns);
      const unidadSelectFields = getUnidadSelectFields(columns);
      const operationalSelectFields = getOperationalSelectFields();

      const result = await db.query(
        `
        SELECT
          ${unidadSelectFields},
          ${operationalSelectFields}
        FROM unidades u
        ${whereClause}
        ORDER BY u.placa
        `,
        params,
      );

      return result.rows;
    } catch (error) {
      console.error("Error en getAll repository:", error);
      throw new Error(`Error al obtener camiones: ${error.message}`);
    }
  }

  async getById(id) {
    try {
      const columns = await getExistingColumns("unidades");
      const unidadSelectFields = getUnidadSelectFields(columns);
      const operationalSelectFields = getOperationalSelectFields();

      const result = await db.query(
        `
        SELECT
          ${unidadSelectFields},
          ${operationalSelectFields}
        FROM unidades u
        WHERE u.id::text = $1
        LIMIT 1
        `,
        [String(id)],
      );

      if (result.rows[0]) {
        return result.rows[0];
      }

      if (/^\d+$/.test(String(id))) {
        const offset = Math.max(Number(id) - 1, 0);
        const fallbackResult = await db.query(
          `
          SELECT
            ${unidadSelectFields},
            ${operationalSelectFields}
          FROM unidades u
          ${getActivoCondition(columns) === "TRUE" ? "" : "WHERE u.activo = TRUE"}
          ORDER BY u.placa
          OFFSET $1
          LIMIT 1
          `,
          [offset],
        );

        return fallbackResult.rows[0] || null;
      }

      return null;
    } catch (error) {
      console.error("Error en getById repository:", error);
      throw new Error(`Error al obtener camion: ${error.message}`);
    }
  }

  async getByPlaca(placa) {
    try {
      const result = await db.query(
        `
        SELECT id, placa, marca, modelo, estado
        FROM unidades
        WHERE UPPER(placa) = UPPER($1)
        LIMIT 1
        `,
        [placa],
      );

      return result.rows[0] || null;
    } catch (error) {
      console.error("Error en getByPlaca:", error);
      throw new Error(`Error al obtener camion por placa: ${error.message}`);
    }
  }

  async getByVin(vin) {
    try {
      const columns = await getExistingColumns("unidades");

      if (!columns.has("vin")) {
        return null;
      }

      const result = await db.query(
        `
        SELECT id, placa, vin
        FROM unidades
        WHERE UPPER(vin) = UPPER($1)
        LIMIT 1
        `,
        [vin],
      );

      return result.rows[0] || null;
    } catch (error) {
      console.error("Error en getByVin:", error);
      throw new Error(`Error al obtener camion por VIN: ${error.message}`);
    }
  }

  async create(data) {
    try {
      const result = await db.query(
        `
        INSERT INTO unidades (
          placa,
          marca,
          modelo,
          anio,
          capacidad_ton,
          estado,
          vin,
          color,
          fecha_registro,
          kilometraje_actual,
          activo,
          notas
        )
        VALUES (
          $1, $2, $3, $4, $5,
          'DISPONIBLE',
          $6, $7, $8, $9,
          TRUE, $10
        )
        RETURNING
          id,
          placa,
          marca,
          modelo,
          anio,
          capacidad_ton,
          estado,
          vin,
          color,
          fecha_registro,
          kilometraje_actual,
          activo,
          0::float AS horas_movimiento,
          0::float AS horas_detenido,
          0::float AS horas_totales,
          kilometraje_actual::float AS kilometros_totales
        `,
        [
          data.placa,
          data.marca,
          data.modelo,
          data.anio,
          data.capacidad_ton,
          data.vin,
          data.color,
          data.fecha_registro,
          data.kilometraje_actual,
          data.notas,
        ],
      );

      const unidad = result.rows[0];

      await this.syncCamionCatalog(unidad);

      return unidad;
    } catch (error) {
      console.error("Error en create repository:", error);
      throw new Error(`Error al registrar camion: ${error.message}`);
    }
  }

  async syncCamionCatalog(unidad) {
    try {
      await db.query(
        `
        INSERT INTO camiones (unidad_id, placa, marca, modelo, estado)
        VALUES ($1, $2, $3, $4, 'disponible')
        ON CONFLICT (placa) DO NOTHING
        `,
        [unidad.id, unidad.placa, unidad.marca, unidad.modelo],
      );
    } catch (error) {
      console.warn(
        "No se pudo sincronizar catalogo de camiones:",
        error.message,
      );
    }
  }

  async getPanel(filters = {}) {
    try {
      const columns = await getExistingColumns("unidades");
      const { whereClause, params } = buildUnidadFilters(filters, columns);
      const unidadSelectFields = getUnidadSelectFields(columns);
      const operationalSelectFields = getOperationalSelectFields();

      const result = await db.query(
        `
        WITH base AS (
          SELECT
            ${unidadSelectFields},
            ${operationalSelectFields}
          FROM unidades u
          ${whereClause}
        )
        SELECT
          COALESCE(json_agg(base ORDER BY placa), '[]'::json) AS camiones,
          COUNT(*)::int AS total_camiones,
          COUNT(*) FILTER (WHERE estado = 'EN_JORNADA')::int AS en_uso,
          COUNT(*) FILTER (WHERE estado = 'DISPONIBLE')::int AS disponibles,
          COUNT(*) FILTER (WHERE estado = 'MANTENIMIENTO')::int AS mantenimiento,
          COALESCE(SUM(horas_movimiento), 0)::float AS horas_movimiento,
          COALESCE(SUM(horas_detenido), 0)::float AS horas_detenido
        FROM base
        `,
        params,
      );

      const row = result.rows[0] || {};
      const horasMovimiento = Number(row.horas_movimiento || 0);
      const horasDetenido = Number(row.horas_detenido || 0);
      const horasTotales = horasMovimiento + horasDetenido;

      return {
        resumen: {
          total_camiones: Number(row.total_camiones || 0),
          en_uso: Number(row.en_uso || 0),
          disponibles: Number(row.disponibles || 0),
          mantenimiento: Number(row.mantenimiento || 0),
        },
        grafica_movimiento: {
          horas_movimiento: horasMovimiento,
          horas_detenido: horasDetenido,
          porcentaje_movimiento:
            horasTotales > 0
              ? Number(((horasMovimiento / horasTotales) * 100).toFixed(2))
              : 0,
          porcentaje_detenido:
            horasTotales > 0
              ? Number(((horasDetenido / horasTotales) * 100).toFixed(2))
              : 0,
        },
        camiones: row.camiones || [],
      };
    } catch (error) {
      console.error("Error en getPanel repository:", error);
      throw new Error(`Error al obtener panel de camiones: ${error.message}`);
    }
  }

  async exportCsv(filters = {}) {
    const panel = await this.getPanel(filters);
    const camiones = panel.camiones || [];

    const headers = [
      "ID",
      "Placa",
      "Marca",
      "Modelo",
      "Anio",
      "Capacidad (ton)",
      "Estado",
      "VIN",
      "Color",
      "Kilometraje",
      "Fecha de Registro",
    ];

    const escapeCsv = (value) => {
      if (value === null || value === undefined) return "";
      const text = String(value).replaceAll('"', '""');
      return `"${text}"`;
    };

    const rows = camiones.map((camion) => [
      camion.id,
      camion.placa,
      camion.marca,
      camion.modelo,
      camion.anio,
      camion.capacidad_ton,
      camion.estado,
      camion.vin,
      camion.color,
      camion.kilometros_totales ?? camion.kilometraje_actual ?? 0,
      camion.fecha_registro,
    ]);

    return [
      headers.map(escapeCsv).join(","),
      ...rows.map((row) => row.map(escapeCsv).join(",")),
    ].join("\n");
  }
}

export default new CamionRepository();
