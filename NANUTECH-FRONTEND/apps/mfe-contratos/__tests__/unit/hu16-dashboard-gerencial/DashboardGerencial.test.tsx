import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getDashboardGerencial } from '@nanutech/api-client';
import DashboardGerencial from '../../../src/modules/dashboard-gerencial/pages/DashboardGerencial';

vi.mock('@nanutech/api-client', () => ({
  getDashboardGerencial: vi.fn(),
}));

describe('DashboardGerencial', () => {
  it('muestra error controlado cuando falla el endpoint gerencial', async () => {
    vi.mocked(getDashboardGerencial).mockRejectedValue(new Error('API no disponible'));

    render(<DashboardGerencial />);

    await waitFor(() => {
      expect(screen.getByText('No se pudo cargar el dashboard gerencial desde el backend.')).not.toBeNull();
    });

    expect(screen.queryByText('Datos referenciales')).toBeNull();
  });
});
