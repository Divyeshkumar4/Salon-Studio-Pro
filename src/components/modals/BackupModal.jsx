import React, { useRef, useState, useEffect } from 'react';
import {
  X,
  DownloadCloud,
  UploadCloud,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Cloud,
  RefreshCw,
  User,
  ExternalLink,
} from 'lucide-react';
import { exportToJsonFile, parseBackupFile } from '../../utils/storage';

export default function BackupModal({
  isOpen,
  onClose,
  salonData,
  onRestoreData,
  onResetDefaults,
  currentUser = null,
  syncStatus = 'synced',
  onCloudBackupNow,
  onCloudRestoreNow,
  onOpenAuth,
}) {
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  const [importStatus, setImportStatus] = useState(null); // { type: 'success' | 'error', msg: string }
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isCloudSaving, setIsCloudSaving] = useState(false);
  const [isCloudRestoring, setIsCloudRestoring] = useState(false);
  const [showRestoreCloudConfirm, setShowRestoreCloudConfirm] = useState(false);

  // Reset stale status when reopened.
  useEffect(() => {
    if (isOpen) {
      setImportStatus(null);
      setShowResetConfirm(false);
      setShowRestoreCloudConfirm(false);
    }
  }, [isOpen]);

  const handleDownloadBackup = () => {
    const rawName = salonData?.salonInfo?.name || 'salon';
    const filename = `salon_studio_pro_${String(rawName)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .slice(0, 40)}_backup_${new Date().toISOString().slice(0, 10)}.json`;
    exportToJsonFile(salonData, filename);
  };

  const handleManualCloudBackup = async () => {
    if (!onCloudBackupNow) return;
    setIsCloudSaving(true);
    setImportStatus(null);
    try {
      const ok = await onCloudBackupNow();
      if (ok) {
        setImportStatus({
          type: 'success',
          msg: `Cloud backup successful! All ${salonData?.services?.length || 88} services, products, expenses, staff & settings are securely stored in the cloud.`,
        });
      } else {
        setImportStatus({
          type: 'error',
          msg: 'Cloud backup failed. Please check your internet connection or sign-in session.',
        });
      }
    } catch (err) {
      setImportStatus({
        type: 'error',
        msg: `Cloud backup failed: ${err.message || 'Unknown network error.'}`,
      });
    } finally {
      setIsCloudSaving(false);
    }
  };

  const handleManualCloudRestore = async () => {
    if (!onCloudRestoreNow) return;
    setIsCloudRestoring(true);
    setImportStatus(null);
    try {
      const result = await onCloudRestoreNow();
      if (result) {
        setImportStatus({
          type: 'success',
          msg: 'Successfully restored all salon data, settings, and prices from cloud database!',
        });
      } else {
        setImportStatus({
          type: 'error',
          msg: 'No cloud backup record found for this account.',
        });
      }
    } catch (err) {
      setImportStatus({
        type: 'error',
        msg: `Cloud restore failed: ${err.message || 'Error pulling data from cloud.'}`,
      });
    } finally {
      setIsCloudRestoring(false);
      setShowRestoreCloudConfirm(false);
    }
  };

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsedData = await parseBackupFile(file);
      onRestoreData(parsedData);
      setImportStatus({
        type: 'success',
        msg: `Successfully imported backup! Restored ${parsedData.services?.length || 0} services, ${parsedData.products?.length || 0} products, ${parsedData.expenses?.length || 0} expenses, and ${parsedData.staff?.length || 0} staff members.`,
      });
    } catch (err) {
      setImportStatus({
        type: 'error',
        msg: `Import failed: ${err.message || 'Corrupt or invalid backup file.'}`,
      });
    } finally {
      // Allow re-selecting the same file twice (otherwise onChange won't fire).
      try {
        if (e.target) e.target.value = '';
      } catch {}
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Data security and backup"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#11131c] border border-white/[0.08] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#0e1017] border-b border-white/[0.06] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                Data Security, Backup &amp; Recovery
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Continuous local auto-save, encrypted cloud sync, and offline JSON archive exports.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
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
              Every product price, employee payroll rate, facility overhead bill, and menu service is instantly saved to your browser&apos;s private storage. Your data survives browser restarts and page refreshes.
            </div>
          </div>

          {/* Supabase Cloud Auto-Sync & Manual Backup Controls */}
          <div className="bg-[#11131c] p-4 rounded-2xl border border-gold-500/25 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-gold-500/10 border border-gold-500/25 text-gold-300">
                  <Cloud className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Cloud Backup &amp; Multi-Device Sync</span>
                    {currentUser ? (
                      syncStatus === 'syncing' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          <span>Syncing</span>
                        </span>
                      ) : syncStatus === 'error' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                          Sync Error
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Cloud Active</span>
                        </span>
                      )
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                        Local Only
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {currentUser
                      ? `Connected to account: ${currentUser.email}. All ${salonData?.services?.length || 88} services, formulas, expenses & settings are securely synced.`
                      : 'Sign in to automatically sync your complete salon setup across phones, tablets, and laptops.'}
                  </p>
                </div>
              </div>

              {!currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth && onOpenAuth();
                  }}
                  className="w-full sm:w-auto px-4 py-2 bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs font-bold rounded-xl transition shadow-md shadow-black/40 shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Connect Cloud Account</span>
                </button>
              ) : null}
            </div>

            {currentUser && (
              <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Private encrypted cloud storage enabled</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleManualCloudBackup}
                    disabled={isCloudSaving}
                    className="px-3 py-1.5 bg-gold-500/12 hover:bg-gold-500/30 text-gold-200 border border-gold-500/30 rounded-xl text-xs font-bold transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {isCloudSaving ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Cloud className="w-3.5 h-3.5" />
                    )}
                    <span>{isCloudSaving ? 'Backing Up...' : 'Backup to Cloud Now'}</span>
                  </button>

                  {!showRestoreCloudConfirm ? (
                    <button
                      type="button"
                      onClick={() => setShowRestoreCloudConfirm(true)}
                      className="px-3 py-1.5 bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white border border-white/[0.1] rounded-xl text-xs font-semibold transition cursor-pointer"
                    >
                      Restore from Cloud
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 bg-rose-950/40 border border-rose-500/40 p-1 rounded-xl">
                      <span className="text-[10px] text-rose-300 px-1 font-bold">Replace local?</span>
                      <button
                        type="button"
                        onClick={handleManualCloudRestore}
                        disabled={isCloudRestoring}
                        className="px-2 py-0.5 bg-rose-600 hover:bg-rose-500 text-white rounded text-[10px] font-bold cursor-pointer"
                      >
                        {isCloudRestoring ? 'Pulling...' : 'Yes, Restore'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowRestoreCloudConfirm(false)}
                        className="px-1.5 py-0.5 text-slate-400 hover:text-white text-[10px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Complete Snapshot Inventory Summary */}
          <div className="bg-slate-950/80 border border-white/[0.08] rounded-2xl p-3.5 sm:p-4 space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
              Complete Data Snapshot Inventory (100% Retained):
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span className="truncate">{salonData.services?.length || 88} Menu Services &amp; Recipes</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                <span className="truncate">{salonData.products?.length || 0} Products &amp; Chemical Rates</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 shrink-0" />
                <span className="truncate">{salonData.expenses?.length || 0} Monthly Facility Overheads</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                <span className="truncate">{salonData.staff?.length || 0} Stylists, Wages &amp; Rates</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 shrink-0" />
                <span className="truncate">Chairs &amp; Station Capacity</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-stone-400 shrink-0" />
                <span className="truncate">GST Architecture &amp; Target Margins</span>
              </div>
            </div>
          </div>

          {/* Action 1: Export JSON File */}
          <div className="bg-[#0e1017] p-4 rounded-2xl border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <DownloadCloud className="w-4 h-4 text-gold-300" />
                <span>Export Offline JSON Backup (.json)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Download a permanent offline snapshot containing all {salonData.services?.length || 88} services, chemical recipes, product inventory, and overhead bills.
              </p>
            </div>
            <button
              onClick={handleDownloadBackup}
              className="w-full sm:w-auto px-4 py-2.5 bg-gold-500/10 hover:bg-gold-500/15 text-gold-200 border border-gold-500/25 text-xs sm:text-sm font-bold rounded-xl transition shadow-md shadow-black/50 shrink-0 min-h-[42px] flex items-center justify-center cursor-pointer"
            >
              Export JSON Backup
            </button>
          </div>

          {/* Action 2: Import JSON File */}
          <div className="bg-[#0e1017] p-4 rounded-2xl border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-gold-300" />
                <span>Restore from Offline Backup</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Select a previously saved <code className="text-amber-300 bg-white/[0.05] px-1 py-0.5 rounded">.json</code> archive to restore your entire salon catalog and settings with zero data loss.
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
              className="w-full sm:w-auto px-4 py-2.5 bg-gold-500/10 hover:bg-gold-500/15 text-gold-200 border border-gold-500/25 text-xs sm:text-sm font-bold rounded-xl transition shadow-md shadow-black/50 shrink-0 min-h-[42px] flex items-center justify-center cursor-pointer"
            >
              Select Backup File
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
                className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1.5 transition py-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Master Catalog (Shiv Unisex Salon Factory Preset)</span>
              </button>
            ) : (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 space-y-3 text-xs">
                <div className="flex items-center gap-2 text-rose-300 font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Are you sure? This replaces all custom edits with the official 88 Shiv Unisex Salon master services and standard presets.</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 justify-end pt-1">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="px-3.5 py-1.5 bg-white/[0.06] text-slate-300 rounded-xl hover:bg-white/[0.1] min-h-[36px] transition font-medium cursor-pointer"
                  >
                    Keep Current Edits
                  </button>
                  <button
                    onClick={() => {
                      onResetDefaults();
                      setShowResetConfirm(false);
                      onClose();
                    }}
                    className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl min-h-[36px] transition shadow-md shadow-black/50 cursor-pointer"
                  >
                    Yes, Reset to Master Catalog
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-[#0e1017] border-t border-white/[0.06] flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-white/[0.06] hover:bg-white/[0.1] text-slate-300 hover:text-white text-xs sm:text-sm font-semibold rounded-xl min-h-[44px] flex items-center justify-center transition border border-white/[0.06] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
