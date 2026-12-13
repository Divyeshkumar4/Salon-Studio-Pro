import React from 'react';
import { AlertTriangle, RefreshCw, Download } from 'lucide-react';
import { downloadDeviceCopy } from '../services/dataAccess';

/**
 * Root error boundary (ROADMAP Phase 0, ADR-0005 era). A render crash must never
 * show a white screen or make an owner fear data loss: contain the crash, keep
 * localStorage untouched, and offer one-click backup + reload. Wrapped around
 * <App /> in main.jsx — removing it fails the guard suite (test-guards.js).
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, backupError: '' };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Telemetry hook (Phase 3): anonymous error signature only — never salon data.
    console.error('[ErrorBoundary] Render crash contained:', error, info?.componentStack);
  }

  handleDownloadBackup = () => {
    try {
      // Preserve the last stored bytes, even if damaged. Never substitute
      // starter data or run the failing parser again during an emergency.
      downloadDeviceCopy();
      this.setState({ backupError: '' });
    } catch (err) {
      this.setState({ backupError: err?.message || 'Backup download failed. Keep this tab open and check browser storage.' });
    }
  };

  handleReload = () => {
    try {
      window.location.reload();
    } catch {
      /* noop — reload button is best-effort */
    }
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div
        role="alert"
        className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-6"
      >
        <div className="max-w-lg w-full rounded-2xl border border-[var(--danger-line)] bg-[var(--bg-surface-1)] shadow-[var(--shadow-popover)] p-8 space-y-5 text-center">
          <div className="flex items-center justify-center gap-2 text-[var(--danger)]">
            <AlertTriangle size={22} aria-hidden="true" />
            <h1 className="text-lg font-semibold">Something went wrong</h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Download the last copy saved on this device before reloading. Recent edits may be missing.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--danger-fill)] hover:opacity-95 text-[var(--text-on-brand)] font-medium text-sm transition-opacity cursor-pointer focus-ring"
            >
              <RefreshCw size={16} aria-hidden="true" />
              Reload app
            </button>
            <button
              type="button"
              onClick={this.handleDownloadBackup}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-3)] text-[var(--text-primary)] font-medium text-sm transition-colors cursor-pointer focus-ring"
            >
              <Download size={16} aria-hidden="true" />
              Download data backup
            </button>
          </div>
          {this.state.backupError && <p role="status" className="text-sm text-[var(--danger)]">{this.state.backupError}</p>}
          <p className="text-[11px] text-[var(--text-muted)] pt-1">
            Keep your backup private. Remove any personal details from the message below before reporting a problem.
          </p>
          <pre className="text-left text-[10px] text-[var(--text-secondary)] bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] rounded-lg p-3 overflow-x-auto max-h-28">
            {String(this.state.error?.message || this.state.error).slice(0, 500)}
          </pre>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
