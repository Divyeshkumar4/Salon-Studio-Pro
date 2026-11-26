import React, { useEffect, useState } from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import Button from './Button.jsx';
import { TextInput } from './Input.jsx';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  description,
  details = [],
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  requirePhrase = '',
  loading = false,
}) {
  const [typedPhrase, setTypedPhrase] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTypedPhrase('');
    }
  }, [isOpen]);

  const normalizedRequired = String(requirePhrase || '').trim();
  const isArmed =
    !normalizedRequired ||
    typedPhrase.trim().toUpperCase() === normalizedRequired.toUpperCase();

  const Icon = tone === 'danger' ? ShieldAlert : AlertTriangle;

  const handleConfirm = async () => {
    if (!isArmed || loading) return;
    await onConfirm?.();
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      icon={Icon}
      size="sm"
      footer={
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'brand' ? 'primary' : 'danger'}
            onClick={handleConfirm}
            disabled={!isArmed || loading}
          >
            {loading ? 'Working...' : confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {description && (
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {description}
          </p>
        )}

        {Array.isArray(details) && details.length > 0 && (
          <div className="pro-panel p-3 space-y-1.5 max-h-52 overflow-y-auto">
            {details.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 text-xs py-1 border-b last:border-b-0 border-[var(--border-subtle)]"
              >
                <span className="text-[var(--text-primary)] font-medium truncate">
                  {typeof item === 'string' ? item : item.label}
                </span>
                {typeof item !== 'string' && item.value != null && (
                  <span className="nums-tabular text-[var(--text-secondary)] shrink-0">
                    {item.value}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {normalizedRequired && (
          <div className="p-3 rounded-lg bg-[var(--danger-soft)] border border-[var(--danger-line)] space-y-2">
            <TextInput
              label={`Type ${normalizedRequired} to unlock`}
              value={typedPhrase}
              onChange={(e) => setTypedPhrase(e.target.value)}
              placeholder={normalizedRequired}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
