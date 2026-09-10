import React, { useRef, useState, useEffect } from 'react';
import {
  X,
  DownloadCloud,
  UploadCloud,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { exportToJsonFile, parseBackupFile } from '../../utils/storage';

export default function BackupModal({
  isOpen,
  onClose,
  salonData,
  onRestoreData,
  onResetDefaults,
}) {
  if (!isOpen) return null;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const fileInputRef = useRef(null);
  const [importStatus, setImportStatus] = useState(null); // { type: 'success' | 'error', msg: string }
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleDownloadBackup = () => {
    const filename = `${salonData.salonInfo.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')}_pricing_backup_${new Date().toISOString().slice(0, 10)}.json`;
    exportToJsonFile(salonData, filename);
  };

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsedData = await parseBackupFile(file);
      onRestoreData(parsedData);
      setImportStatus({
        type: 'success',
        msg: `Successfully imported backup! Restored ${parsedData.services?.length || 0} services, ${parsedData.products?.length || 0} products, ${parsedData.expenses?.length || 0} expenses, and ${parsedData.staff?.length || 0} staff members.${parsedData._restoredUserMode ? ` (Restored ${parsedData._restoredUserMode} mode preference)` : ''}`,
      });
    } catch (err) {
      setImportStatus({
        type: 'error',
        msg: `Import failed: ${err.message || 'Corrupt or invalid backup file.'}`,
      });
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0D1424] border border-white/[0.08] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#0B101D] border-b border-white/[0.06] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                Data Security & Backup
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Manage cloud-free browser memory and offline JSON snapshots
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition min-w-[36px] min-h-[36px] flex items-center justify-center"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 flex-1 overflow-y-auto touch-scroll">
          {/* Real-time browser auto-save notice */}
          <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-emerald-300 block mb-0.5">Continuous Auto-Save Active</strong>
              Every product price, employee salary, overhead expense, and menu price is immediately saved to your browser's private local storage. You will never lose your changes on page refresh.
            </div>
          </div>

          {/* Complete Snapshot Inventory Summary */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 sm:p-4 space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
              Included in Every Backup (100% Complete):
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span className="truncate">{salonData.services?.length || 88} Menu Services & Recipes</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                <span className="truncate">{salonData.products?.length || 0} Products & Chemical Rates</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                <span className="truncate">{salonData.expenses?.length || 0} Monthly Shop Overheads</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                <span className="truncate">{salonData.staff?.length || 0} Stylists, Wages & Rates</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                <span className="truncate">Chairs & Station Capacity</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                <span className="truncate">GST Mode & Target Margins</span>
              </div>
            </div>
          </div>

          {/* Action 1: Export JSON File */}
          <div className="bg-[#060911] p-4 rounded-2xl border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <DownloadCloud className="w-4 h-4 text-sky-400" />
                <span>Export Full Backup (.json)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Download a permanent offline copy containing all {salonData.services?.length || 88} services, recipes, products, and overhead bills.
              </p>
            </div>
            <button
              onClick={handleDownloadBackup}
              className="w-full sm:w-auto px-4 py-2.5 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs sm:text-sm font-bold rounded-xl transition shadow-md shadow-sky-950/50 shrink-0 min-h-[42px] flex items-center justify-center"
            >
              Export JSON
            </button>
          </div>

          {/* Action 2: Import JSON File */}
          <div className="bg-[#060911] p-4 rounded-2xl border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-amber-400" />
                <span>Restore from Backup</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Upload a previously saved <code className="text-amber-300 bg-white/[0.05] px-1 py-0.5 rounded">.json</code> file to restore your entire salon database without missing any data.
              </p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileSelected}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto px-4 py-2.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs sm:text-sm font-bold rounded-xl transition shadow-md shadow-amber-950/50 shrink-0 min-h-[42px] flex items-center justify-center"
            >
              Upload File
            </button>
          </div>

          {/* Import Status Alert */}
          {importStatus && (
            <div
              className={`p-3.5 rounded-2xl text-xs flex items-center gap-2.5 ${
                importStatus.type === 'success'
                  ? 'bg-emerald-950/50 border border-emerald-500/50 text-emerald-300'
                  : 'bg-rose-950/50 border border-rose-500/50 text-rose-300'
              }`}
            >
              {importStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              )}
              <span>{importStatus.msg}</span>
            </div>
          )}

          {/* Action 3: Reset to Default Shiv Unisex Salon */}
          <div className="pt-3 border-t border-white/[0.06]">
            {!showResetConfirm ? (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1.5 transition py-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Original Shiv Unisex Salon Factory Preset</span>
              </button>
            ) : (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 space-y-3 text-xs">
                <div className="flex items-center gap-2 text-rose-300 font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Are you sure? This replaces your current edits with initial factory defaults.</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 justify-end pt-1">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="px-3.5 py-1.5 bg-white/[0.06] text-slate-300 rounded-xl hover:bg-white/[0.1] min-h-[36px] transition font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onResetDefaults();
                      setShowResetConfirm(false);
                      onClose();
                    }}
                    className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl min-h-[36px] transition shadow-md shadow-rose-950/50"
                  >
                    Yes, Reset Everything
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-[#0B101D] border-t border-white/[0.06] flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-white/[0.06] hover:bg-white/[0.1] text-slate-300 hover:text-white text-xs sm:text-sm font-semibold rounded-xl min-h-[44px] flex items-center justify-center transition border border-white/[0.06]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
