export class Camion {
  constructor({
    id,
    placa,
    marca,
    modelo,
    anio = null,
    capacidad_ton = null,
    estado = "DISPONIBLE",
    vin = null,
    color = null,
    kilometraje_actual = 0,
    fecha_registro = null,
    horas_movimiento = 0,
    horas_detenido = 0,
    horas_totales = 0,
    kilometros_totales = 0,
    activo = true,
  }) {
    this.id = id;
    this.placa = placa;
    this.marca = marca;
    this.modelo = modelo;
    this.anio = anio;
    this.capacidad_ton = capacidad_ton;
    this.estado = estado;
    this.vin = vin;
    this.color = color;
    this.kilometraje_actual = kilometraje_actual;
    this.fecha_registro = fecha_registro;
    this.horas_movimiento = horas_movimiento;
    this.horas_detenido = horas_detenido;
    this.horas_totales = horas_totales;
    this.kilometros_totales = kilometros_totales;
    this.activo = activo;
  }

  toJSON() {
    return {
      id: this.id,
      placa: this.placa,
      marca: this.marca,
      modelo: this.modelo,
      anio: this.anio,
      capacidad_ton: Number(this.capacidad_ton || 0),
      estado: this.estado,
      vin: this.vin,
      color: this.color,
      kilometraje_actual: Number(this.kilometraje_actual || 0),
      fecha_registro: this.fecha_registro,
      horas_movimiento: Number(this.horas_movimiento || 0),
      horas_detenido: Number(this.horas_detenido || 0),
      horas_totales: Number(this.horas_totales || 0),
      kilometros_totales: Number(this.kilometros_totales || 0),
      activo: Boolean(this.activo),
    };
  }

  static fromDatabase(row) {
    if (!row) return null;

    return new Camion({
      id: row.id,
      placa: row.placa,
      marca: row.marca,
      modelo: row.modelo,
      anio: row.anio,
      capacidad_ton: row.capacidad_ton,
      estado: row.estado,
      vin: row.vin,
      color: row.color,
      kilometraje_actual: row.kilometraje_actual,
      fecha_registro: row.fecha_registro,
      horas_movimiento: row.horas_movimiento,
      horas_detenido: row.horas_detenido,
      horas_totales: row.horas_totales,
      kilometros_totales: row.kilometros_totales,
      activo: row.activo,
    });
  }

  static fromDatabaseList(rows = []) {
    return rows.map((row) => Camion.fromDatabase(row));
  }
}
