import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';
import api, { DEFAULT_CONTENT } from '../services/api';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: {
      ...actual.default,
      getContent: vi.fn(),
      getMe: vi.fn(),
      login: vi.fn(),
      logout: vi.fn()
    }
  };
});

function renderAt(route) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('App routing & ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.getContent.mockResolvedValue(DEFAULT_CONTENT);
    api.getMe.mockRejectedValue(new Error('Unauthorized'));
  });

  it('renders HomePage at /', async () => {
    renderAt('/');
    expect(
      await screen.findByText(DEFAULT_CONTENT.home.headline)
    ).toBeInTheDocument();
  });

  it('renders BandPage at /band', async () => {
    renderAt('/band');
    expect(await screen.findByText(/CÂU CHUYỆN NGHỆ THUẬT/i)).toBeInTheDocument();
  });

  it('renders InstrumentsPage at /instruments', async () => {
    renderAt('/instruments');
    expect(
      await screen.findByText('Taylor 814ce Grand Auditorium')
    ).toBeInTheDocument();
  });

  it('renders ShowsPage at /shows', async () => {
    renderAt('/shows');
    expect(
      await screen.findByText(/Các đêm diễn của Hosana Studio/i)
    ).toBeInTheDocument();
  });

  it('renders AudioPage at /audio', async () => {
    renderAt('/audio');
    expect(
      await screen.findByRole('heading', { name: /Không gian Âm thanh Hosana/i })
    ).toBeInTheDocument();
  });

  it('renders ContactPage at /contact', async () => {
    renderAt('/contact');
    expect(
      await screen.findByText(/Kết nối cùng Hosana Studio/i)
    ).toBeInTheDocument();
  });

  it('renders LoginPage at /login', async () => {
    renderAt('/login');
    expect(
      await screen.findByRole('heading', { name: /Đăng nhập Quản trị/i })
    ).toBeInTheDocument();
  });

  it('redirects /admin to /login when unauthenticated', async () => {
    renderAt('/admin');
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Đăng nhập Quản trị/i })
      ).toBeInTheDocument();
    });
    expect(
      screen.queryByText(/Bảng điều khiển Quản trị Nội dung/i)
    ).not.toBeInTheDocument();
  });

  it('renders AdminPage at /admin when authenticated', async () => {
    api.getMe.mockResolvedValue({
      user: { id: 'adm-1', username: 'admin', role: 'super_admin' }
    });
    renderAt('/admin');
    expect(
      await screen.findByText(/Bảng điều khiển Quản trị Nội dung/i)
    ).toBeInTheDocument();
  });
});
