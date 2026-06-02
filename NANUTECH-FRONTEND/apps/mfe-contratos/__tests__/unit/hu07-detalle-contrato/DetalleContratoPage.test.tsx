import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  actualizarContrato,
  asignarUnidadesContrato,
  getCamiones,
  getContratoById,
  type Camion,
  type Contrato,
} from '@nanutech/api-client';
import { DetalleContratoPage } from '../../../src/modules/detalle-contrato';

vi.mock('@nanutech/api-client', () => ({
  actualizarContrato: vi.fn(),
  asignarUnidadesContrato: vi.fn(),
  getCamiones: vi.fn(),
  getContratoById: vi.fn(),
}));

const getContratoByIdMock = vi.mocked(getContratoById);
const getCamionesMock = vi.mocked(getCamiones);
const actualizarContratoMock = vi.mocked(actualizarContrato);
const asignarUnidadesContratoMock = vi.mocked(asignarUnidadesContrato);

const camionesDisponibles: Camion[] = [
  { id: 'truck-mno', placa: 'MNO-345', marca: 'Volvo', modelo: 'FH' },
  { id: 'truck-def', placa: 'DEF-456', marca: 'Scania', modelo: 'R450' },
];

const historialBase: NonNullable<Contrato['historial']> = [
  {
    id: 'hist-1',
    campo: 'Tarifa',
    valor_anterior: 80,
    valor_nuevo: 95,
    ip_address: '127.0.0.1',
    created_at: '2026-02-01T10:00:00.000Z',
  },
];

const buildContratoDetalle = (overrides: Partial<Contrato> = {}): Contrato => ({
  id: 'cont-2024-004',
  codigo: 'CONT-2024-004',
  cliente: 'Alimentos Premium S.A.C.',
  ruc: '20111111111',
  tipo_servicio: 'POR_KM',
  fecha_inicio: '2023-12-31',
  fecha_fin: '2026-04-29',
  origen: 'Lima',
  destino: 'Trujillo',
  distancia_estimada_km: 560,
  tarifa_por_km: 95,
  tarifa_por_hora: 0,
  tarifa_espera: 0,
  tarifa: 95,
  moneda: 'PEN',
  estado: 'VIGENTE',
  descripcion: 'Transporte refrigerado de alimentos perecibles.',
  created_at: '2024-01-02T10:00:00.000Z',
  updated_at: '2026-02-01T10:00:00.000Z',
  unidades: [{ id: 'truck-mno', placa: 'MNO-345', marca: 'Volvo', modelo: 'FH' }],
  historial: historialBase,
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  getContratoByIdMock.mockResolvedValue(buildContratoDetalle());
  getCamionesMock.mockResolvedValue(camionesDisponibles);
  actualizarContratoMock.mockImplementation(async (_id, payload) => {
    const tarifa = Number(payload.tarifa ?? 95);

    return buildContratoDetalle({
      cliente: payload.cliente ?? 'Alimentos Premium S.A.C.',
      tipo_servicio: payload.tipo_servicio ?? 'POR_KM',
      estado: payload.estado ?? 'VIGENTE',
      moneda: payload.moneda ?? 'PEN',
      tarifa,
      fecha_inicio: payload.fecha_inicio ?? '2023-12-31',
      fecha_fin: payload.fecha_fin ?? '2026-04-29',
      descripcion: payload.descripcion ?? 'Transporte refrigerado de alimentos perecibles.',
      historial: [
        ...historialBase,
        {
          id: 'hist-2',
          campo: 'Tarifa',
          valor_anterior: 95,
          valor_nuevo: tarifa,
          ip_address: '127.0.0.1',
          created_at: '2026-06-02T10:00:00.000Z',
        },
      ],
    });
  });
  asignarUnidadesContratoMock.mockImplementation(async (_id, unidadIds) =>
    buildContratoDetalle({
      unidades: unidadIds
        .map((unidadId) => camionesDisponibles.find((camion) => camion.id === unidadId))
        .filter((camion): camion is Camion => Boolean(camion)),
      historial: [
        ...historialBase,
        {
          id: 'hist-unidades',
          campo: 'Camiones',
          valor_anterior: 'MNO-345',
          valor_nuevo: 'MNO-345, DEF-456',
          ip_address: '127.0.0.1',
          created_at: '2026-06-02T10:05:00.000Z',
        },
      ],
    })
  );
});

const renderDetalle = () =>
  render(<DetalleContratoPage contratoId="cont-2024-004" onBack={vi.fn()} />);

describe('DetalleContratoPage - HU07', () => {
  it('muestra codigo, cliente, descripcion y rango de vigencia del contrato seleccionado', async () => {
    renderDetalle();

    expect((await screen.findAllByText('CONT-2024-004')).length).toBeGreaterThan(0);
    expect(screen.getByText('Alimentos Premium S.A.C.')).toBeTruthy();
    expect(screen.getByText(/Transporte refrigerado/i)).toBeTruthy();
    expect(screen.getByText(/31 de diciembre de 2023/i)).toBeTruthy();
    expect(screen.getByText(/29 de abril de 2026/i)).toBeTruthy();
  });

  it('permite editar reglas de tarifa y registra el cambio en historial', async () => {
    renderDetalle();

    await screen.findAllByText('CONT-2024-004');
    fireEvent.click(screen.getByRole('button', { name: /Tarifas/i }));
    fireEvent.change(screen.getByLabelText('Tarifa'), { target: { value: '150' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    await waitFor(() => {
      expect(screen.getByText(/Cambios guardados/i)).toBeTruthy();
    });
    expect(screen.getAllByText('Tarifa').length).toBeGreaterThan(0);
    expect(screen.getAllByText('95').length).toBeGreaterThan(0);
    expect(screen.getByText('150')).toBeTruthy();
    expect(screen.getAllByText('127.0.0.1').length).toBeGreaterThan(0);
  });

  it('cambia de pestañas sin perder el contexto del contrato seleccionado', async () => {
    renderDetalle();

    await screen.findAllByText('CONT-2024-004');
    fireEvent.click(screen.getByRole('button', { name: /Historial/i }));
    expect(screen.getByText('Detalle de Contrato')).toBeTruthy();
    expect(screen.getAllByText('CONT-2024-004').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Camiones/i }));
    expect(screen.getByText(/Camiones Asignados/i)).toBeTruthy();
    expect(screen.getByText('MNO-345')).toBeTruthy();
  });

  it('valida que la fecha de fin no sea menor a la fecha de inicio', async () => {
    renderDetalle();

    await screen.findAllByText('CONT-2024-004');
    fireEvent.click(screen.getByRole('button', { name: /Editar/i }));
    fireEvent.change(screen.getByLabelText('Fecha de Fin'), { target: { value: '2020-01-01' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    expect(await screen.findByText(/La fecha de fin no puede ser menor/i)).toBeTruthy();
  });

  it('permite seleccionar multiples camiones mostrando placa y modelo', async () => {
    renderDetalle();

    await screen.findAllByText('CONT-2024-004');
    fireEvent.click(screen.getByRole('button', { name: /Editar/i }));
    fireEvent.click(screen.getByLabelText(/DEF-456/i));

    expect(screen.getByText('Scania R450')).toBeTruthy();
    expect(screen.getByText(/Camiones seleccionados: 2/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));
    await waitFor(() => {
      expect(screen.getByText(/Cambios guardados/i)).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /Camiones/i }));
    expect(screen.getByText(/Camiones Asignados \(2\)/i)).toBeTruthy();
    expect(screen.getByText('DEF-456')).toBeTruthy();
  });
});
