import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminPage from '../pages/AdminPage';
import api, { DEFAULT_CONTENT } from '../services/api';

const mockUseAuth = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockUseAuth()
}));

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: {
      ...actual.default,
      importContent: vi.fn(),
      exportContent: vi.fn(),
      getBookings: vi.fn()
    }
  };
});

describe('AdminPage', () => {
  const reloadContent = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    vi.clearAllMocks();
    api.getBookings.mockResolvedValue([]);
  });

  it('shows Dry-Run preview modal when importing a .json file as super_admin', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'adm-1', username: 'admin', role: 'super_admin' },
      logout: vi.fn()
    });

    api.importContent.mockResolvedValue({
      dryRun: true,
      currentCounts: { members: 4, instruments: 5, shows: 3, audio: 3, bookings: 0 },
      importCounts: { members: 6, instruments: 7, shows: 4, audio: 3, bookings: 1 }
    });

    render(
      <MemoryRouter>
        <AdminPage content={DEFAULT_CONTENT} reloadContent={reloadContent} />
      </MemoryRouter>
    );

    const fileInput = screen.getByLabelText(/Nhập JSON/i);
    const importPayload = {
      data: {
        ...DEFAULT_CONTENT,
        band: {
          ...DEFAULT_CONTENT.band,
          members: [...DEFAULT_CONTENT.band.members, { id: 'm5', name: 'New', role: 'Bass' }]
        }
      }
    };
    const jsonText = JSON.stringify(importPayload);
    const file = new File([jsonText], 'hosana-backup.json', { type: 'application/json' });
    if (typeof file.text !== 'function') {
      file.text = async () => jsonText;
    }

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(api.importContent).toHaveBeenCalledWith(importPayload, { dryRun: true });
    });

    expect(
      await screen.findByText(/XEM TRƯỚC NHẬP JSON \(DRY-RUN\)/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('dialog', { name: /Xem trước dữ liệu nhập JSON/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Tệp: hosana-backup\.json/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xác nhận ghi đè/i })).toBeInTheDocument();
  });

  it('hides Tài khoản Admin tab and Nhập JSON button when logged in as editor', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'adm-2', username: 'editor1', role: 'editor' },
      logout: vi.fn()
    });

    render(
      <MemoryRouter>
        <AdminPage content={DEFAULT_CONTENT} reloadContent={reloadContent} />
      </MemoryRouter>
    );

    expect(screen.getByText('Editor')).toBeInTheDocument();
    expect(screen.queryByText(/Tài khoản Admin/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Nhập JSON/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Xuất JSON/i)).toBeInTheDocument();
  });
});
