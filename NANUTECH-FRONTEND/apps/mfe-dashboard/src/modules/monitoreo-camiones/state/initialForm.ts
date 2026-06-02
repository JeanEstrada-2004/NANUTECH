import type { FormState } from "../types";

// Valores iniciales del formulario de registro.
export const initialForm: FormState = {
  id: "",
  placa: "",
  marca: "",
  modelo: "",
  anio: String(new Date().getFullYear()),
  capacidad_ton: "",
  vin: "",
  color: "",
  fecha_registro: new Date().toISOString().slice(0, 10),
  kilometraje_actual: "0",
  notas: "",
};
