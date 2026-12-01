import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ContactPage from '../pages/ContactPage';
import api, { DEFAULT_CONTENT } from '../services/api';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: {
      ...actual.default,
      createBooking: vi.fn()
    }
  };
});

describe('ContactPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows validation error when required fields are missing', async () => {
    render(
      <MemoryRouter>
        <ContactPage content={DEFAULT_CONTENT} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Gửi yêu cầu Booking/i }));

    expect(
      await screen.findByText(/Vui lòng điền đầy đủ Họ tên, Email và Nội dung yêu cầu\./i)
    ).toBeInTheDocument();
    expect(api.createBooking).not.toHaveBeenCalled();
  });

  it('calls api.createBooking and shows success notice on valid submission', async () => {
    api.createBooking.mockResolvedValue({ id: 'bkg-1', status: 'new' });

    render(
      <MemoryRouter>
        <ContactPage content={DEFAULT_CONTENT} />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText('Nguyễn Minh Anh'), {
      target: { value: 'Trần Gia Huy' }
    });
    fireEvent.change(screen.getByPlaceholderText('ban@example.com'), {
      target: { value: 'huy@example.com' }
    });
    fireEvent.change(
      screen.getByPlaceholderText(/Chia sẻ thêm về sự kiện/i),
      { target: { value: 'Đặt lịch biểu diễn acoustic ngày 24/12.' } }
    );

    fireEvent.click(screen.getByRole('button', { name: /Gửi yêu cầu Booking/i }));

    await waitFor(() => {
      expect(api.createBooking).toHaveBeenCalledTimes(1);
    });

    expect(api.createBooking).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Trần Gia Huy',
        email: 'huy@example.com',
        message: 'Đặt lịch biểu diễn acoustic ngày 24/12.'
      })
    );

    expect(
      await screen.findByText(/Yêu cầu của bạn đã được gửi thành công!/i)
    ).toBeInTheDocument();
  });
});
