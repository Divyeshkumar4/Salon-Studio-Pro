import React, { useRef, useState } from 'react';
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
        msg: `Successfully imported backup! Loaded ${parsedData.services?.length || 0} services and ${parsedData.expenses?.length || 0} expenses.`,
      });
    } catch (err) {
      setImportStatus({
        type: 'error',
        msg: `Import failed: ${err.message || 'Corrupt or invalid backup file.'}`,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Data Security, Backup & Restore</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5">
          {/* Real-time browser auto-save notice */}
          <div className="bg-emerald-950/40 border border-emerald-700/50 rounded-xl p-3.5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300">
              <strong className="text-emerald-300 block mb-0.5">Continuous Auto-Save Active:</strong>
              Every product price, employee salary, overhead expense, and menu price is immediately saved to your computer's local browser memory. You will not lose your work on page refresh.
            </div>
          </div>

          {/* Action 1: Export JSON File */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <DownloadCloud className="w-4 h-4 text-sky-400" />
                <span>Export Full Backup File (.json)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Download a permanent copy of all {salonData.services.length} services, recipes, and expenses to your computer or phone.
              </p>
            </div>
            <button
              onClick={handleDownloadBackup}
              className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl transition shadow-md shadow-sky-950/50 shrink-0"
            >
              Export
            </button>
          </div>

          {/* Action 2: Import JSON File */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <UploadCloud className="w-4 h-4 text-amber-400" />
                <span>Restore from Backup File</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Upload a previously saved <code className="text-amber-300">.json</code> file to restore your entire salon setup.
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
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-bold rounded-xl transition shadow-md shadow-amber-950/50 shrink-0"
            >
              Upload
            </button>
          </div>

          {/* Import Status Alert */}
          {importStatus && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                importStatus.type === 'success'
                  ? 'bg-emerald-950/60 border border-emerald-600 text-emerald-300'
                  : 'bg-rose-950/60 border border-rose-600 text-rose-300'
              }`}
            >
              {importStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{importStatus.msg}</span>
            </div>
          )}

          {/* Action 3: Reset to Default Shiv Unisex Salon */}
          <div className="pt-2 border-t border-slate-800">
            {!showResetConfirm ? (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="text-xs text-slate-500 hover:text-rose-400 flex items-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Original Shiv Unisex Salon Preset</span>
              </button>
            ) : (
              <div className="bg-rose-950/30 border border-rose-800/60 rounded-xl p-3 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-rose-300 font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>Are you sure? This replaces your current edits with initial defaults.</span>
                </div>
                <div className="flex items-center gap-2 justify-end pt-1">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="px-3 py-1 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onResetDefaults();
                      setShowResetConfirm(false);
                      onClose();
                    }}
                    className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg"
                  >
                    Yes, Reset Everything
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold rounded-xl"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
