import { useEffect, useMemo, useState } from 'react';
import {
  actualizarContrato,
  asignarUnidadesContrato,
  getCamiones,
  getContratoById,
  type Camion,
  type Contrato,
} from '@nanutech/api-client';
import {
  AssignedTrucksCard,
  DetailHeader,
  DetailTabs,
  EditContractPanel,
  ExpirationWarning,
  GeneralInfoCard,
  HistoryPanel,
  StatsCards,
  TariffPanel,
} from '../components/DetalleContratoComponents';
import type {
  CamionDisponible,
  DetalleContrato,
  DetalleContratoForm,
  DetalleContratoPageProps,
  DetalleContratoTab,
  EstadoContratoDetalle,
  HistorialContrato,
} from '../types';

const toDateInput = (value?: string | null) => (value ? value.slice(0, 10) : '');

const normalizeEstado = (value?: string): EstadoContratoDetalle => {
  if (value === 'VENCIDO' || value === 'SUSPENDIDO') return value;
  return 'VIGENTE';
};

const stringifyValue = (value: unknown) => {
  if (value === null || value === undefined || value === '') return '-';
  return String(value);
};

const mapHistorial = (items: Contrato['historial'] = []): HistorialContrato[] =>
  items.map((item, index) => ({
    id: item.id || `hist-${index}`,
    fechaHora: item.created_at || new Date().toISOString(),
    campo: item.campo || item.accion || 'Actualizacion',
    valorAnterior: stringifyValue(item.valor_anterior),
    valorNuevo: stringifyValue(item.valor_nuevo),
    ip: item.ip_address || '-',
  }));

const mapApiTruck = (truck: Camion): CamionDisponible => ({
  id: truck.id,
  placa: truck.placa,
  modelo: [truck.marca, truck.modelo].filter(Boolean).join(' ') || truck.modelo || 'Sin modelo',
});

const mapAssignedTruck = (unidad: NonNullable<Contrato['unidades']>[number]): CamionDisponible => ({
  id: unidad.id || unidad.unidad_id || unidad.placa,
  placa: unidad.placa,
  modelo: [unidad.marca, unidad.modelo].filter(Boolean).join(' ') || unidad.modelo || 'Sin modelo',
});

const mergeTrucks = (available: CamionDisponible[], assigned: CamionDisponible[]) => {
  const byId = new Map<string, CamionDisponible>();

  [...assigned, ...available].forEach((truck) => {
    byId.set(truck.id, truck);
  });

  return Array.from(byId.values()).sort((a, b) => a.placa.localeCompare(b.placa));
};

const mapContrato = (apiContrato: Contrato): DetalleContrato => {
  const unidades = apiContrato.unidades || [];

  return {
    id: apiContrato.id,
    codigo: apiContrato.codigo || apiContrato.id,
    cliente: apiContrato.cliente,
    ruc: apiContrato.ruc || '',
    tipoServicio: apiContrato.tipo_servicio,
    estado: normalizeEstado(apiContrato.estado),
    moneda: (apiContrato.moneda === 'USD' ? 'USD' : 'PEN'),
    tarifa: Number(apiContrato.tarifa ?? apiContrato.total_referencial ?? apiContrato.tarifa_por_km ?? 0),
    fechaInicio: toDateInput(apiContrato.fecha_inicio),
    fechaFin: toDateInput(apiContrato.fecha_fin),
    descripcion: apiContrato.descripcion || '',
    origen: apiContrato.origen || '',
    destino: apiContrato.destino || '',
    fechaCreacion: apiContrato.created_at || new Date().toISOString(),
    ultimaActualizacion: apiContrato.updated_at || apiContrato.created_at || new Date().toISOString(),
    unidadIds: unidades
      .map((unidad) => unidad.id || unidad.unidad_id)
      .filter((unidadId): unidadId is string => Boolean(unidadId)),
    historial: mapHistorial(apiContrato.historial),
  };
};

const buildForm = (contrato: DetalleContrato): DetalleContratoForm => ({
  cliente: contrato.cliente,
  tipoServicio: contrato.tipoServicio,
  estado: contrato.estado,
  moneda: contrato.moneda,
  tarifa: String(contrato.tarifa),
  fechaInicio: contrato.fechaInicio,
  fechaFin: contrato.fechaFin,
  descripcion: contrato.descripcion,
  unidadIds: contrato.unidadIds,
});

export default function DetalleContratoPage({ contratoId, onBack }: DetalleContratoPageProps) {
  const [contrato, setContrato] = useState<DetalleContrato | null>(null);
  const [availableTrucks, setAvailableTrucks] = useState<CamionDisponible[]>([]);
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [activeTab, setActiveTab] = useState<DetalleContratoTab>('resumen');
  const [form, setForm] = useState<DetalleContratoForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    let active = true;

    const loadDetalle = async () => {
      setLoading(true);
      setError('');
      setSuccessMessage('');

      try {
        const [detalle, camionesResult] = await Promise.all([
          getContratoById(contratoId),
          getCamiones().catch(() => [] as Camion[]),
        ]);

        if (!active) return;

        const mappedContrato = mapContrato(detalle);
        const assignedTrucks = (detalle.unidades || []).map(mapAssignedTruck);
        const available = camionesResult.map(mapApiTruck);

        setContrato(mappedContrato);
        setAvailableTrucks(mergeTrucks(available, assignedTrucks));
        setForm(buildForm(mappedContrato));
        setMode('view');
        setActiveTab('resumen');
      } catch {
        if (!active) return;
        setContrato(null);
        setForm(null);
        setAvailableTrucks([]);
        setError('No se pudo cargar el detalle del contrato desde el backend.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadDetalle();

    return () => {
      active = false;
    };
  }, [contratoId, reloadKey]);

  const selectedTrucks = useMemo(
    () => availableTrucks.filter((truck) => contrato?.unidadIds.includes(truck.id)),
    [availableTrucks, contrato]
  );

  const updateForm = (patch: Partial<DetalleContratoForm>) => {
    setForm((current) => (current ? { ...current, ...patch } : current));
    setError('');
    setSuccessMessage('');
  };

  const toggleTruck = (truckId: string) => {
    setForm((current) => {
      if (!current) return current;
      const exists = current.unidadIds.includes(truckId);
      return {
        ...current,
        unidadIds: exists ? current.unidadIds.filter((id) => id !== truckId) : [...current.unidadIds, truckId],
      };
    });
    setError('');
    setSuccessMessage('');
  };

  const validateForm = () => {
    if (!form) return 'No se pudo cargar el formulario.';
    if (!form.cliente.trim()) return 'El nombre del cliente es obligatorio.';
    if (form.tarifa === '' || Number(form.tarifa) < 0) return 'La tarifa no puede ser negativa.';
    if (form.fechaInicio && form.fechaFin && new Date(`${form.fechaFin}T00:00:00`) < new Date(`${form.fechaInicio}T00:00:00`)) {
      return 'La fecha de fin no puede ser menor a la fecha de inicio.';
    }
    return '';
  };

  const saveChanges = async () => {
    if (!contrato || !form) return;

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setError('');
      const updatedContrato = await actualizarContrato(contrato.id, {
        cliente: form.cliente.trim(),
        tipo_servicio: form.tipoServicio,
        estado: form.estado,
        moneda: form.moneda,
        tarifa: Number(form.tarifa),
        fecha_inicio: form.fechaInicio,
        fecha_fin: form.fechaFin || undefined,
        descripcion: form.descripcion.trim(),
      });

      const previousUnits = [...contrato.unidadIds].sort().join(',');
      const nextUnits = [...form.unidadIds].sort().join(',');
      const finalContrato =
        previousUnits === nextUnits
          ? updatedContrato
          : await asignarUnidadesContrato(contrato.id, form.unidadIds);

      const mappedContrato = mapContrato(finalContrato);
      const assignedTrucks = (finalContrato.unidades || []).map(mapAssignedTruck);

      setContrato(mappedContrato);
      setAvailableTrucks((current) => mergeTrucks(current, assignedTrucks));
      setForm(buildForm(mappedContrato));
      setMode('view');
      setActiveTab('historial');
      setSuccessMessage('Cambios guardados en backend.');
    } catch {
      setError('No se pudieron guardar los cambios del contrato.');
    }
  };

  const cancelEdit = () => {
    if (!contrato) return;
    setForm(buildForm(contrato));
    setMode('view');
    setError('');
    setSuccessMessage('');
  };

  if (loading) {
    return (
      <main className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
        Cargando detalle del contrato...
      </main>
    );
  }

  if (!contrato || !form) {
    return (
      <main className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">
        <p className="font-semibold">{error || 'No se pudo cargar el contrato.'}</p>
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={() => setReloadKey((current) => current + 1)} className="rounded-md bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700">
            Reintentar
          </button>
          <button type="button" onClick={onBack} className="rounded-md border border-red-200 bg-white px-4 py-2 font-semibold text-red-700 hover:bg-red-100">
            Volver
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <DetailHeader
        contrato={contrato}
        mode={mode}
        onBack={onBack}
        onEdit={() => {
          setMode('edit');
          setError('');
          setSuccessMessage('');
        }}
      />

      {mode === 'view' ? (
        <>
          <ExpirationWarning contrato={contrato} />
          <DetailTabs activeTab={activeTab} onChange={setActiveTab} />
          {successMessage && (
            <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
              {successMessage}
            </div>
          )}

          {activeTab === 'resumen' && (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
              <GeneralInfoCard contrato={contrato} />
              <StatsCards contrato={contrato} />
            </div>
          )}

          {activeTab === 'tarifas' && (
            <TariffPanel form={form} error={error} onChange={updateForm} onSave={saveChanges} />
          )}

          {activeTab === 'camiones' && (
            <AssignedTrucksCard contrato={contrato} trucks={availableTrucks} />
          )}

          {activeTab === 'historial' && <HistoryPanel historial={contrato.historial} />}

          {activeTab !== 'camiones' && (
            <AssignedTrucksCard contrato={{ ...contrato, unidadIds: selectedTrucks.map((truck) => truck.id) }} trucks={availableTrucks} />
          )}
        </>
      ) : (
        <EditContractPanel
          contrato={contrato}
          form={form}
          trucks={availableTrucks}
          error={error}
          onChange={updateForm}
          onToggleTruck={toggleTruck}
          onSave={saveChanges}
          onCancel={cancelEdit}
        />
      )}
    </main>
  );
}
