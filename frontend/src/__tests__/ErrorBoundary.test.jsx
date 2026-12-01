import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ErrorBoundary from '../components/ErrorBoundary';

function ThrowingChild() {
  throw new Error('Test render crash');
}

describe('ErrorBoundary', () => {
  it('displays fallback UI when a child component throws', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>
    );

    expect(
      screen.getByText(/Đã xảy ra lỗi không mong muốn/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Test render crash')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Tải lại trang/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Về Trang chủ/i })
    ).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
