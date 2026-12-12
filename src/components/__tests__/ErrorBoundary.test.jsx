// @vitest-environment jsdom
/**
 * Component layer (docs/VERIFICATION.md). The error boundary is the reliability
 * floor of Phase 0: a render crash must show the safe fallback with the backup
 * CTA — never a white screen. Guard suite G3 pins its wiring; this proves the
 * actual render behavior.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { STORAGE_KEY } from '../../services/dataAccess.js';
import ErrorBoundary from '../ErrorBoundary';

function Bomb() {
  throw new Error('simulated render crash');
}

function Fine() {
  return <p>Salon content</p>;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('ErrorBoundary (reliability floor)', () => {
  it('renders children untouched when nothing throws', () => {
    render(
      <ErrorBoundary>
        <Fine />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Salon content')).toBeTruthy();
  });

  it('contains a render crash: safe fallback, data-safe message, both CTAs', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText('Something went wrong')).toBeTruthy();
    expect(screen.getByText(/download the last copy saved/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /reload app/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /download data backup/i })).toBeTruthy();
    expect(errSpy).toHaveBeenCalled();
  });

  it('reports a missing backup and exports even malformed device data byte for byte', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<ErrorBoundary><Bomb /></ErrorBoundary>);
    const download = screen.getByRole('button', { name: /download data backup/i });
    fireEvent.click(download);
    expect(screen.getByRole('status').textContent).toMatch(/no stored salon copy/i);
    const raw = '{"sales":[{"id":"receipt-1","total":300}';
    localStorage.setItem(STORAGE_KEY, raw);
    const createObjectURL = vi.fn(() => 'blob:fixture');
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    fireEvent.click(download);
    expect(click).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0];
    const text = await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsText(blob);
    });
    expect(text).toBe(raw);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows the error message for support triage (truncated, never silent)', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByText(/simulated render crash/)).toBeTruthy();
  });
});
