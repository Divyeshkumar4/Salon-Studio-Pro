import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  DownloadCloud,
  UploadCloud,
  RotateCcw,
  Cloud,
  RefreshCw,
  HardDrive,
  History,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  exportToJsonFile,
  parseBackupFile,
  mergeWithDefaultSalonData,
  readLastGoodSnapshot,
  saveLastGoodSnapshot,
  restoreLastGoodSnapshot,
  writeImportUndoSnapshot,
  restoreImportUndoSnapshot,
  getOutboxSummary,
  clearDeadLetterOps,
  retryDeadLetterOps,
} from '../../services/dataAccess';
import { ModalDialog, ConfirmDialog, Button, StatusBadge } from '../kit';
import { useToast } from '../Toast';

const recoveryWriteError = {
  type: 'error',
  msg: 'The recovery copy could not be saved. Free space on this device and try again.',
};

export default function BackupModal({
  isOpen,
  storageFull = false,
  onClose,
  salonData,
  onRestoreData,
  onResetDefaults,
  currentUser = null,
  syncStatus = 'synced',
  onCloudBackupNow,
  onCloudRestoreNow,
  onRetryOutbox,
  onOpenAuth,
}) {
  const { success: toastSuccess, error: toastError } = useToast();
  const fileInputRef = useRef(null);

  const [statusBanner, setStatusBanner] = useState(null); // { type: 'success' | 'error', msg: string }
  const [pendingImportData, setPendingImportData] = useState(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmCloudRestoreOpen, setConfirmCloudRestoreOpen] = useState(false);
  const [confirmSnapshotRestoreOpen, setConfirmSnapshotRestoreOpen] = useState(false);
  const [isCloudSaving, setIsCloudSaving] = useState(false);
  const [isCloudRestoring, setIsCloudRestoring] = useState(false);
  const [snapshotRevision, setSnapshotRevision] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStatusBanner(null);
      setPendingImportData(null);
      setConfirmResetOpen(false);
      setConfirmCloudRestoreOpen(false);
      setConfirmSnapshotRestoreOpen(false);
      setSnapshotRevision((v) => v + 1);
    }
  }, [isOpen]);

  // Re-evaluate only when modal opens or snapshotRevision ticks
  const lastGoodState = useMemo(
    () => (isOpen ? readLastGoodSnapshot() : { status: 'empty', salonData: null, quarantinedAt: '' }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen, snapshotRevision]
  );
  const lastGoodSnapshot = lastGoodState?.status === 'ok' ? lastGoodState.salonData : null;

  const outboxSummary = useMemo(
    () => (isOpen ? getOutboxSummary(null, currentUser?.id) : { total: 0, pending: 0, deadLetter: 0, lastError: '' }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen, snapshotRevision, currentUser?.id]
  );

  const serviceCount = Array.isArray(salonData?.services) ? salonData.services.length : 0;
  const productCount = Array.isArray(salonData?.products) ? salonData.products.length : 0;
  const expenseCount = Array.isArray(salonData?.expenses) ? salonData.expenses.length : 0;
  const staffCount = Array.isArray(salonData?.staff) ? salonData.staff.length : 0;
  const salesCount = Array.isArray(salonData?.sales) ? salonData.sales.length : 0;

  const handleDownloadBackup = () => {
    const rawName = salonData?.salonInfo?.name || 'salon';
    const filename = `salon_studio_pro_${String(rawName)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .slice(0, 40)}_backup_${new Date().toISOString().slice(0, 10)}.json`;
    exportToJsonFile(salonData, filename);
    setStatusBanner({
      type: 'success',
      msg: `Downloaded offline JSON backup (${serviceCount} services, ${salesCount} bills).`,
    });
  };

  const handleManualCloudBackup = async () => {
    if (!onCloudBackupNow) return;
    setIsCloudSaving(true);
    setStatusBanner(null);
    try {
      const ok = await onCloudBackupNow();
      if (ok) {
        setStatusBanner({
          type: 'success',
          msg: `Uploaded snapshot (${serviceCount} services, ${productCount} products, ${staffCount} stylists) to cloud storage.`,
        });
      } else {
        setStatusBanner({
          type: 'error',
          msg: 'Cloud backup did not complete. Check your connection or sign-in status.',
        });
      }
    } catch (err) {
      setStatusBanner({
        type: 'error',
        msg: `Cloud backup failed: ${err.message || 'Network error.'}`,
      });
    } finally {
      setIsCloudSaving(false);
    }
  };

  const handleConfirmCloudRestore = async () => {
    if (!onCloudRestoreNow) return;
    setIsCloudRestoring(true);
    setStatusBanner(null);
    try {
      const result = await onCloudRestoreNow();
      if (result) {
        setSnapshotRevision((v) => v + 1);
        setStatusBanner({
          type: 'success',
          msg: 'Restored salon data from cloud storage. A copy of your previous local data was kept in last-good recovery.',
        });
      } else {
        setStatusBanner({
          type: 'error',
          msg: 'No cloud record found for this account.',
        });
      }
    } catch (err) {
      setStatusBanner({
        type: 'error',
        msg: `Cloud restore failed: ${err.message || 'Unable to read cloud backup.'}`,
      });
    } finally {
      setIsCloudRestoring(false);
      setConfirmCloudRestoreOpen(false);
    }
  };

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusBanner(null);
    try {
      const parsedData = await parseBackupFile(file);
      setPendingImportData(parsedData);
    } catch (err) {
      setStatusBanner({
        type: 'error',
        msg: `Import failed: ${err.message || 'Corrupt or invalid backup file.'}`,
      });
    } finally {
      try {
        if (e.target) e.target.value = '';
      } catch {}
    }
  };

  const handleConfirmFileImport = () => {
    if (!pendingImportData) return;
    const importedSvcCount = pendingImportData.services?.length || 0;
    const importedBillCount = pendingImportData.sales?.length || 0;
    if (!writeImportUndoSnapshot(null, salonData)) {
      setPendingImportData(null);
      setStatusBanner(recoveryWriteError);
      return;
    }
    try {
      onRestoreData?.(pendingImportData);
    } catch (error) {
      setPendingImportData(null);
      setStatusBanner({ type: 'error', msg: error.message });
      return;
    }
    setStatusBanner({
      type: 'success',
      msg: `Restored backup (${importedSvcCount} services, ${pendingImportData.products?.length || 0} products, ${pendingImportData.staff?.length || 0} stylists).`,
    });
    toastSuccess(`Imported ${importedSvcCount} services, ${importedBillCount} bills. Wrong file?`, {
      duration: 10000,
      action: {
        label: 'Undo',
        onClick: () => {
          try {
            const { salonData: previous } = restoreImportUndoSnapshot(null, mergeWithDefaultSalonData);
            onRestoreData?.(previous);
            setSnapshotRevision((v) => v + 1);
            toastSuccess('Restored salon data from before file import.');
          } catch (err) {
            toastError(err?.message || 'Unable to undo import.');
          }
        },
      },
    });
    setPendingImportData(null);
    setSnapshotRevision((v) => v + 1);
    onClose?.(); // The Undo notification must be accessible outside the native modal.
  };

  const handleConfirmSnapshotRecovery = () => {
    try {
      const { salonData: recovered } = restoreLastGoodSnapshot(
        null,
        salonData,
        mergeWithDefaultSalonData
      );
      onRestoreData?.(recovered);
      setConfirmSnapshotRestoreOpen(false);
      setSnapshotRevision((v) => v + 1);
      setStatusBanner({
        type: 'success',
        msg: `Recovered local snapshot (${recovered.services?.length || 0} services, ${recovered.sales?.length || 0} bills).`,
      });
      toastSuccess('Recovered saved copy. Current state saved as fallback.');
    } catch (err) {
      setConfirmSnapshotRestoreOpen(false);
      const msg = err?.message || 'Saved recovery snapshot could not be restored.';
      setStatusBanner({ type: 'error', msg });
      toastError(msg);
    }
  };

  const handleConfirmFactoryReset = () => {
    if (!saveLastGoodSnapshot(null, salonData)) {
      setConfirmResetOpen(false);
      setStatusBanner(recoveryWriteError);
      return;
    }
    try {
      onResetDefaults?.();
    } catch (error) {
      setConfirmResetOpen(false);
      setStatusBanner({ type: 'error', msg: error.message });
      return;
    }
    setConfirmResetOpen(false);
    setSnapshotRevision((v) => v + 1);
    onClose?.();
  };

  return (
    <>
      <ModalDialog
        isOpen={isOpen}
        onClose={onClose}
        title="Backup & recovery"
        subtitle="Local browser auto-save, JSON archive exports, and optional cloud sync over HTTPS"
        icon={ShieldCheck}
        size="lg"
        footer={
          <div className="flex justify-end">
            <Button variant="secondary" onClick={onClose}>
              Done
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          {statusBanner && (
            <div
              role={statusBanner.type === 'error' ? 'alert' : 'status'}
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                statusBanner.type === 'success'
                  ? 'bg-[var(--success-soft)] border-[var(--success-line)] text-[var(--text-primary)]'
                  : 'bg-[var(--danger-soft)] border-[var(--danger-line)] text-[var(--text-primary)]'
              }`}
            >
              {statusBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--success)] mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 text-[var(--danger)] mt-0.5" />
              )}
              <span className="leading-relaxed">{statusBanner.msg}</span>
            </div>
          )}

          {/* Local persistence truth banner */}
          <div className="pro-panel p-4 flex items-start gap-3">
            <HardDrive className={`w-4 h-4 shrink-0 mt-0.5 ${storageFull ? 'text-[var(--danger)]' : 'text-[var(--success)]'}`} strokeWidth={1.75} />
            <div className="space-y-1 text-xs text-[var(--text-secondary)] leading-relaxed">
              <div className="font-semibold text-[var(--text-primary)]">
                {storageFull ? 'Device save failed' : 'Automatic device storage is active'}
              </div>
              <p>
                {storageFull
                  ? 'Download a JSON backup before leaving this page. Free space on your device and retry any failed bills.'
                  : 'Changes save in this browser. Clearing site data removes local copies, so keep regular JSON backups or enable cloud sync.'}
              </p>
            </div>
          </div>

          {/* Current inventory snapshot counts */}
          <div className="pro-panel p-4 space-y-2.5">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Included in every backup snapshot
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-[var(--text-primary)]">
              <div className="p-2.5 rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] nums-tabular">
                <strong className="block text-sm">{serviceCount}</strong>
                <span className="text-[var(--text-muted)]">Menu services</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] nums-tabular">
                <strong className="block text-sm">{productCount}</strong>
                <span className="text-[var(--text-muted)]">Products</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] nums-tabular">
                <strong className="block text-sm">{expenseCount}</strong>
                <span className="text-[var(--text-muted)]">Overheads</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] nums-tabular">
                <strong className="block text-sm">{staffCount}</strong>
                <span className="text-[var(--text-muted)]">Stylists</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] nums-tabular">
                <strong className="block text-sm">{salesCount}</strong>
                <span className="text-[var(--text-muted)]">Recorded bills</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-subtle)]">
                <strong className="block text-sm">Settings</strong>
                <span className="text-[var(--text-muted)]">GST &amp; chairs</span>
              </div>
            </div>
          </div>

          {/* JSON export */}
          <div className="pro-panel p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <DownloadCloud className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                <span>Export JSON archive</span>
              </h4>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                This file includes client details, staff rates and bills. It is unencrypted. Keep it somewhere private.
              </p>
            </div>
            <Button variant="primary" onClick={handleDownloadBackup} className="w-full sm:w-auto shrink-0">
              Download JSON
            </Button>
          </div>

          {/* JSON import */}
          <div className="pro-panel p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                <span>Restore from JSON file</span>
              </h4>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Preview the contents of a saved JSON backup before restoring it. A recovery snapshot of your current data is saved first.
              </p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileSelected}
              className="hidden"
            />
            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto shrink-0"
            >
              Choose JSON File
            </Button>
          </div>

          {/* Cloud sync card */}
          <div className="pro-panel p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Cloud Sync
                </span>
              </div>
              {currentUser ? (
                <StatusBadge
                  tone={syncStatus === 'error' ? 'warning' : 'healthy'}
                  label={
                    syncStatus === 'syncing'
                      ? 'Syncing'
                      : syncStatus === 'error'
                      ? 'Needs retry'
                      : 'Connected'
                  }
                />
              ) : (
                <StatusBadge tone="info" label="Not connected" />
              )}
            </div>

            {currentUser ? (
              <div className="space-y-2.5">
                <p className="text-xs text-[var(--text-secondary)]">
                  Signed in as <strong className="text-[var(--text-primary)]">{currentUser.email}</strong>. Data syncs over HTTPS to your account storage.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleManualCloudBackup}
                    disabled={isCloudSaving}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isCloudSaving ? 'animate-spin' : ''}`} />
                    <span>{isCloudSaving ? 'Uploading...' : 'Back up to cloud now'}</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmCloudRestoreOpen(true)}
                    disabled={isCloudRestoring}
                  >
                    Pull cloud copy
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-xs text-[var(--text-secondary)]">
                  Connect an account to keep prices and bills aligned across multiple devices.
                </p>
                <Button variant="secondary" size="sm" onClick={onOpenAuth}>
                  Connect Cloud Account
                </Button>
              </div>
            )}
          </div>

          {/* Outbox sync queue / dead-letter notice (T-402) */}
          {(outboxSummary.deadLetter > 0 || outboxSummary.pending > 0) && (
            <div
              role={outboxSummary.deadLetter > 0 ? 'alert' : 'status'}
              className={`pro-panel p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                outboxSummary.deadLetter > 0 ? 'border-[var(--warning-line)] bg-[var(--warning-soft)]' : ''
              }`}
            >
              <div className="space-y-1 text-xs">
                <div className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[var(--warning)] shrink-0" />
                  <span>
                    {outboxSummary.deadLetter > 0
                      ? `${outboxSummary.deadLetter} offline sync ${outboxSummary.deadLetter === 1 ? 'change' : 'changes'} failed after retries`
                      : `${outboxSummary.pending} offline sync ${outboxSummary.pending === 1 ? 'change' : 'changes'} waiting to upload`}
                  </span>
                </div>
                <p className="text-[var(--text-secondary)]">
                  Your local browser copy is safe. Retry when online or dismiss stale queue warnings.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {onRetryOutbox && currentUser && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={async () => {
                      retryDeadLetterOps(null, currentUser?.id);
                      await onRetryOutbox();
                      setSnapshotRevision((v) => v + 1);
                    }}
                  >
                    Retry sync
                  </Button>
                )}
                {outboxSummary.deadLetter > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      clearDeadLetterOps(null, currentUser?.id);
                      setSnapshotRevision((v) => v + 1);
                      toastSuccess('Cleared failed outbox warnings.');
                    }}
                  >
                    Dismiss failed
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Corrupt quarantine warning (T-104) */}
          {lastGoodState?.status === 'corrupt' && (
            <div
              role="alert"
              className="p-3.5 rounded-xl border border-[var(--danger-line)] bg-[var(--danger-soft)] text-xs text-[var(--text-primary)] flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-[var(--danger)] mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-semibold">
                  Recovery snapshot rejected ({lastGoodState.error || 'QUARANTINE_CORRUPT'})
                </div>
                <p className="text-[var(--text-secondary)]">
                  The previous stored recovery snapshot was corrupted and could not be loaded. Your live salon data was kept untouched.
                </p>
              </div>
            </div>
          )}

          {/* Last-good recovery card (shown whenever a local snapshot exists) */}
          {lastGoodSnapshot && (
            <div className="pro-panel p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <History className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                  <span>Last saved recovery snapshot</span>
                </h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  {Array.isArray(lastGoodSnapshot.services) ? lastGoodSnapshot.services.length : 0} services,{' '}
                  {Array.isArray(lastGoodSnapshot.sales) ? lastGoodSnapshot.sales.length : 0} bills preserved prior to your last restore or reset
                  {lastGoodState?.quarantinedAt ? ` (${new Date(lastGoodState.quarantinedAt).toLocaleString('en-IN')})` : ''}.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmSnapshotRestoreOpen(true)}
                className="shrink-0"
              >
                Recover Snapshot
              </Button>
            </div>
          )}

          {/* Armed Factory Reset */}
          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <div className="text-xs text-[var(--text-muted)]">
              Restore the default starter menu if starting fresh.
            </div>
            <Button
              variant="danger-soft"
              size="sm"
              onClick={() => setConfirmResetOpen(true)}
              className="shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Factory Reset...</span>
            </Button>
          </div>
        </div>
      </ModalDialog>

      {/* Confirm JSON Import */}
      <ConfirmDialog
        isOpen={Boolean(pendingImportData)}
        onClose={() => setPendingImportData(null)}
        onConfirm={handleConfirmFileImport}
        title="Restore from backup file?"
        description="This replaces your active salon catalog and records with the selected file. A snapshot of your current data will be saved locally first so you can undo."
        details={[
          { label: 'Services in file', value: pendingImportData?.services?.length ?? 0 },
          { label: 'Products in file', value: pendingImportData?.products?.length ?? 0 },
          { label: 'Overheads in file', value: pendingImportData?.expenses?.length ?? 0 },
          { label: 'Stylists in file', value: pendingImportData?.staff?.length ?? 0 },
          { label: 'Bills in file', value: pendingImportData?.sales?.length ?? 0 },
        ]}
        confirmLabel="Restore Backup"
        tone="warning"
      />

      {/* Confirm Cloud Restore */}
      <ConfirmDialog
        isOpen={confirmCloudRestoreOpen}
        onClose={() => setConfirmCloudRestoreOpen(false)}
        onConfirm={handleConfirmCloudRestore}
        title="Replace local data with cloud copy?"
        description="Your current local state will be saved to recovery before pulling the saved copy from cloud storage."
        confirmLabel="Pull Cloud Copy"
        tone="warning"
        loading={isCloudRestoring}
      />

      {/* Confirm Recovery Snapshot */}
      <ConfirmDialog
        isOpen={confirmSnapshotRestoreOpen}
        onClose={() => setConfirmSnapshotRestoreOpen(false)}
        onConfirm={handleConfirmSnapshotRecovery}
        title="Recover previous local snapshot?"
        description="Restores the snapshot saved right before your previous import, cloud pull, or reset."
        details={
          lastGoodSnapshot
            ? [
                { label: 'Services', value: lastGoodSnapshot.services?.length ?? 0 },
                { label: 'Bills', value: lastGoodSnapshot.sales?.length ?? 0 },
              ]
            : []
        }
        confirmLabel="Recover Snapshot"
        tone="brand"
      />

      {/* Armed Factory Reset */}
      <ConfirmDialog
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={handleConfirmFactoryReset}
        title="Reset to starter catalog?"
        description="This replaces your customized prices, recipes, expenses, bills, and clients with the Sample Salon menu and settings. A recovery snapshot is saved first, and you can also export JSON beforehand."
        confirmLabel="Reset Everything"
        requirePhrase="RESET"
        tone="danger"
      />
    </>
  );
}
