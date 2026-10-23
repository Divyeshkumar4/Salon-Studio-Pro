import React from 'react';
import { AlertTriangle, RefreshCw, Download } from 'lucide-react';
import { loadSalonData, exportToJsonFile } from '../services/dataAccess';

/**
 * Root error boundary (ROADMAP Phase 0, ADR-0005 era). A render crash must never
 * show a white screen or make an owner fear data loss: contain the crash, keep
 * localStorage untouched, and offer one-click backup + reload. Wrapped around
 * <App /> in main.jsx — removing it fails the guard suite (test-guards.js).
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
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
      const data = loadSalonData();
      const day = new Date().toISOString().slice(0, 10);
      exportToJsonFile(data, `salon_backup_emergency_${day}.json`);
    } catch (err) {
      console.error('[ErrorBoundary] Emergency backup export failed:', err);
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
        className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6"
      >
        <div className="max-w-lg w-full rounded-2xl border border-rose-500/30 bg-slate-900 p-8 space-y-5 text-center">
          <div className="flex items-center justify-center gap-2 text-rose-400">
            <AlertTriangle size={22} aria-hidden="true" />
            <h1 className="text-lg font-semibold">Something went wrong</h1>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            An unexpected error interrupted the app. <strong>Your salon data is safe</strong> —
            it is saved on this device and was not affected by this crash.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-medium text-sm transition-colors"
            >
              <RefreshCw size={16} aria-hidden="true" />
              Reload app
            </button>
            <button
              type="button"
              onClick={this.handleDownloadBackup}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-600 hover:border-slate-400 text-slate-200 font-medium text-sm transition-colors"
            >
              <Download size={16} aria-hidden="true" />
              Download data backup
            </button>
          </div>
          <p className="text-[11px] text-slate-500 pt-1">
            If this keeps happening, export the backup and contact support with the
            message below.
          </p>
          <pre className="text-left text-[10px] text-slate-500 bg-slate-950/70 border border-slate-800 rounded-lg p-3 overflow-x-auto max-h-28">
            {String(this.state.error?.message || this.state.error).slice(0, 500)}
          </pre>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
