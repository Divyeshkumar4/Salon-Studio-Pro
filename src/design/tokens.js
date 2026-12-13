/**
 * Canonical JavaScript mirror of src/index.css Design System v2 tokens
 * ("Graphite" dark / "Paper" light — ADR-0007, T-207).
 *
 * One source, two consumers: CSS custom properties in src/index.css match these
 * exact values. UI components must never hardcode hex literals; confetti,
 * browser meta theme-color, and shared print templates read from here.
 */

export const THEME_COLORS = Object.freeze({
  dark: '#08090a',
  light: '#f7f7f8',
});

export const BRAND_COLORS = Object.freeze({
  brand: '#5e6ad2',
  hover: '#444db5',
  deep: '#4f58c7',
  textDark: '#b2baff',
  textLight: '#444ec0',
});

export const SEMANTIC_COLORS = Object.freeze({
  dark: Object.freeze({
    success: '#4cb782',
    warning: '#f2c94c',
    danger: '#ff9393',
    textPrimary: '#f7f8f8',
  }),
  light: Object.freeze({
    success: '#116842',
    warning: '#805702',
    danger: '#ac2637',
    textPrimary: '#16161a',
  }),
});

/** Fixed neutral paper-medium palette for printed receipts, P&L, and payslips. */
export const PRINT_NEUTRAL_PALETTE = Object.freeze({
  paper: '#ffffff',
  ink: '#111111',
  muted: '#444444',
  subtle: '#555555',
  rule: '#cccccc',
});

/** Celebratory confetti palette derived from v2 Graphite/Paper tokens (indigo + success + ink). */
export function confettiPalette() {
  return [
    BRAND_COLORS.brand,
    SEMANTIC_COLORS.dark.success,
    SEMANTIC_COLORS.dark.textPrimary,
  ];
}
