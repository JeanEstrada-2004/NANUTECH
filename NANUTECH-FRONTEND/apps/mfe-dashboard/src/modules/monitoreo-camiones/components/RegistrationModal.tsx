import type { FormEvent } from "react";
import type { FormState } from "../types";
import { FormInput } from "./FormInput";
import { Icon } from "./Icon";

type RegistrationModalProps = {
  form: FormState;
  error: string;
  onChange: (field: keyof FormState, value: string | boolean) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function RegistrationModal({ form, error, onChange, onClose, onSubmit }: RegistrationModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/50 px-4 py-8">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-lg bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Icon name="truck" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Registrar Nuevo Camion</h2>
              <p className="text-xs text-gray-500">Completa todos los datos requeridos del vehiculo</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-gray-400 hover:text-gray-700">
            x
          </button>
        </div>

        <h3 className="mb-3 text-sm font-bold text-gray-900">Informacion Basica</h3>
        <div className="grid grid-cols-2 gap-3">
          <FormInput label="ID *" value={form.id} onChange={(value) => onChange("id", value)} placeholder="unidad-001" />
          <FormInput label="Placa *" value={form.placa} onChange={(value) => onChange("placa", value)} placeholder="ABC-123" />
          <FormInput label="Marca *" value={form.marca} onChange={(value) => onChange("marca", value)} placeholder="Volvo, Scania..." />
          <FormInput label="Modelo *" value={form.modelo} onChange={(value) => onChange("modelo", value)} placeholder="FH16, R450..." />
          <FormInput label="Anio *" type="number" value={form.anio} onChange={(value) => onChange("anio", value)} />
          <FormInput label="Capacidad (ton) *" type="number" value={form.capacidad_ton} onChange={(value) => onChange("capacidad_ton", value)} placeholder="28" />
          <FormInput label="VIN *" value={form.vin} onChange={(value) => onChange("vin", value)} placeholder="VIN unico" />
          <FormInput label="Color *" value={form.color} onChange={(value) => onChange("color", value)} placeholder="Blanco, Rojo..." />
        </div>

        <h3 className="mb-3 mt-5 text-sm font-bold text-gray-900">Informacion Operativa</h3>
        <div className="grid grid-cols-2 gap-3">
          <FormInput label="Fecha de Registro" type="date" value={form.fecha_registro} onChange={(value) => onChange("fecha_registro", value)} />
          <FormInput label="Kilometraje Actual" type="number" value={form.kilometraje_actual} onChange={(value) => onChange("kilometraje_actual", value)} />
        </div>

        <label className="mt-3 flex flex-col gap-1 text-xs font-semibold text-gray-700">
          Notas Adicionales
          <textarea
            value={form.notas}
            onChange={(event) => onChange("notas", event.target.value)}
            placeholder="Informacion adicional sobre el camion..."
            className="min-h-20 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-normal outline-none focus:border-blue-500"
          />
        </label>

        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
          <strong>Estado Inicial: Disponible.</strong> El camion sera registrado con estado Disponible y listo para asignar a jornadas.
        </div>

        {error && <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>}

        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700">
            Cancelar
          </button>
          <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            Registrar Camion
          </button>
        </div>
      </form>
    </div>
  );
}
