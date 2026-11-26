/**
 * Shared neutral print document builder (T-207).
 * Replaces inline window.open HTML/CSS strings across destinations so all
 * printed bills, P&L summaries, and payslips share one safe, fixed neutral
 * paper palette (PRINT_NEUTRAL_PALETTE) regardless of active screen theme.
 */
import { escapeHtml } from './security.js';
import { PRINT_NEUTRAL_PALETTE } from '../design/tokens.js';

export function buildPrintDocumentHtml({ title = 'Salon Print', bodyHtml = '', compact = false } = {}) {
  const safeTitle = escapeHtml(title);
  const pad = compact ? '20px' : '24px';
  const cellPad = compact ? '6px 4px' : '8px 4px';
  const { paper, ink, muted, subtle, rule } = PRINT_NEUTRAL_PALETTE;

  return (
    `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${safeTitle}</title>` +
    `<style>` +
    `body{font-family:system-ui,-apple-system,sans-serif;padding:${pad};margin:0;background:${paper};color:${ink};font-variant-numeric:tabular-nums;}` +
    `h2{margin:0 0 8px 0;font-size:17px;}` +
    `p{margin:8px 0;font-size:12px;line-height:1.45;}` +
    `table{width:100%;border-collapse:collapse;margin:14px 0;}` +
    `td,th{padding:${cellPad};border-bottom:1px dashed ${rule};font-size:13px;vertical-align:top;}` +
    `th{font-weight:600;color:${muted};}` +
    `.c{text-align:center;}.r{text-align:right;font-weight:600;}.muted{font-size:12px;color:${subtle};}.sub{font-size:12px;color:${muted};}` +
    `@media print{body{padding:0;}}` +
    `</style></head><body>${bodyHtml}` +
    `<script>window.onload=function(){window.print();};</script></body></html>`
  );
}

/**
 * Opens an isolated print popup window and prints the neutral document.
 * Returns true if the popup opened and wrote successfully, false if blocked.
 */
export function openPrintDocument({
  title = 'Salon Print',
  bodyHtml = '',
  width = 440,
  height = 640,
  compact = false,
  onBlocked = 'print-fallback',
} = {}) {
  try {
    if (typeof window === 'undefined' || typeof window.open !== 'function') {
      return false;
    }
    const w = window.open('', '_blank', `width=${width},height=${height}`);
    if (!w) {
      if (onBlocked === 'print-fallback' && typeof window.print === 'function') {
        window.print();
      }
      return false;
    }
    w.opener = null;
    w.document.open();
    w.document.write(buildPrintDocumentHtml({ title, bodyHtml, compact }));
    w.document.close();
    return true;
  } catch {
    if (onBlocked === 'print-fallback' && typeof window !== 'undefined' && typeof window.print === 'function') {
      try {
        window.print();
      } catch {}
    }
    return false;
  }
}
