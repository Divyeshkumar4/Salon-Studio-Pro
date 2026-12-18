import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Settings, AlertTriangle } from 'lucide-react';
import { getOutboxSummary, clearDeadLetterOps, retryDeadLetterOps } from '../../services/dataAccess';
import { ModalDialog, Button, ConfirmDialog } from '../kit';
import { formValues, problems, configuration } from './salonConfiguration';
import SalonFields from './SalonFields';

const sections = { identity: 'Salon Identity', capacity: 'Chairs & Hours', pricing: 'Pricing & Tax', loyalty: 'Loyalty' };

export default function SettingsModal({ isOpen, ...props }) {
  return isOpen ? <SettingsEditor key={props.currentUser?.id} {...props} /> : null;
}

function SettingsEditor({ onClose, salonData, onSaveSettings, currentUser, onRetryOutbox }) {
  const [outboxRev, setOutboxRev] = useState(0);
  const outboxSummary = useMemo(() => getOutboxSummary(null, currentUser?.id), [outboxRev, currentUser?.id]);
  const [section, setSection] = useState('identity');
  const [discard, setDiscard] = useState(false);
  const [applyAll, setApplyAll] = useState(false);
  const [originals, setOriginals] = useState({});
  const [changes, setChanges] = useState({});
  const [focusError, setFocusError] = useState(null);
  const form = useRef(null);
  const { staff = [], services = [] } = salonData;
  const latest = formValues(salonData);
  const values = { ...latest, ...changes };
  const dirty = Object.keys(changes).length > 0 || applyAll;
  const errors = problems(values, staff);
  const conflict = Object.keys(changes).find(key => latest[key] !== originals[key] && String(changes[key]) !== String(latest[key]));

  function update(key, value) {
    // Compare against what was on screen at the first edit of each field.
    if (!Object.hasOwn(changes, key)) setOriginals(prev => ({ ...prev, [key]: latest[key] }));
    setChanges(previous => {
      const next = { ...previous, [key]: value };
      if (String(value) === String(latest[key])) delete next[key];
      return next;
    });
  }

  useLayoutEffect(() => {
    form.current.closest('.dialog-body').scrollTop = 0;
    if (focusError) form.current.elements.namedItem(focusError.key)?.focus();
  }, [section, focusError]);

  function save(event) {
    event.preventDefault();
    if (conflict) return;
    const first = Object.values(errors)[0];
    if (first) {
      setSection(first.section);
      setFocusError(first);
      return;
    }
    const config = configuration(values, latest);
    // Avoid replacing an unrelated value in an older backup with a display fallback.
    for (const [key, value] of Object.entries(salonData.salonInfo || {})) {
      if (!Object.hasOwn(config.salonInfo, key) || Object.hasOwn(changes, key)) continue;
      if (['taxInclusive', 'taxRatePercent'].includes(key) && Object.hasOwn(changes, 'gstEnabled')) continue;
      config.salonInfo[key] = value;
    }
    onSaveSettings({
      ...config,
      applyStaffToAllServices: applyAll ? values.defaultCostingStaffId : undefined,
    });
    onClose?.();
  }

  const close = () => dirty ? setDiscard(true) : onClose?.();
  return <>
    <ModalDialog isOpen onClose={close} confirmClose title="Salon settings" icon={Settings} size="lg"
      subtitle="Save once for all four sections." className="salon-settings"
      footer={<div className="flex justify-between items-center gap-2">
        <Button variant="ghost" onClick={close}>Cancel</Button>
        <Button type="submit" form="salon-settings-form" variant="primary" disabled={!!conflict}>Save Settings</Button>
      </div>}>
      <div className="salon-choices" role="group" aria-label="Salon settings sections">
        {Object.entries(sections).map(([key, label]) => <button type="button" className="focus-ring" key={key}
          aria-pressed={key === section} onClick={() => { setFocusError(null); setSection(key); }}>{label}</button>)}
      </div>
      <div className="space-y-4 mt-4">
        {outboxSummary.deadLetter > 0 && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[var(--warning-soft)] border border-[var(--warning-line)] text-xs text-[var(--text-primary)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-semibold">
                  {outboxSummary.deadLetter} offline sync {outboxSummary.deadLetter === 1 ? 'change' : 'changes'} parked after max retries
                </div>
                <p className="text-[var(--text-secondary)]">
                  Local data on this device is safe. {outboxSummary.lastError ? `Last error: ${outboxSummary.lastError}` : 'Retry when connected.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {onRetryOutbox && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={async () => {
                    retryDeadLetterOps(null, currentUser?.id);
                    await onRetryOutbox();
                    setOutboxRev((v) => v + 1);
                  }}
                >
                  Retry sync
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  clearDeadLetterOps(null, currentUser?.id);
                  setOutboxRev((v) => v + 1);
                }}
              >
                Dismiss
              </Button>
            </div>
          </div>
        )}
        {conflict && <div role="alert" className="salon-note">
          <p>Another tab or device changed a setting you’re editing. Review the latest version before saving.</p>
          <Button onClick={() => {
            setOriginals({});
            setChanges({});
            setApplyAll(false);
            setFocusError(null);
            setSection('identity');
          }}>Discard my edits and reload settings</Button>
        </div>}
        <form ref={form} noValidate id="salon-settings-form" onSubmit={save} className="salon-fields">
          <SalonFields section={section} values={values} set={update} staff={staff} errors={errors}
            applyAll={applyAll} onApplyAll={setApplyAll} serviceCount={services.length} />
        </form>
      </div>
    </ModalDialog>
    <ConfirmDialog isOpen={discard} title="Discard settings changes?" description="Your edits across all sections will be lost."
      confirmLabel="Discard changes" cancelLabel="Keep editing" onConfirm={onClose} onClose={() => setDiscard(false)} />
  </>;
}
