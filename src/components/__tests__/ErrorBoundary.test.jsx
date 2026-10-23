// @vitest-environment jsdom
/**
 * Component layer (L2, docs/TESTING.md). The error boundary is the reliability
 * floor of Phase 0: a render crash must show the safe fallback with the backup
 * CTA — never a white screen. Guard suite G3 pins its wiring; this proves the
 * actual render behavior.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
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
    expect(screen.getByText(/your salon data is safe/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /reload app/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /download data backup/i })).toBeTruthy();
    expect(errSpy).toHaveBeenCalled();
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
