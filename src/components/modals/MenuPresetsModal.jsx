import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Layers,
  Check,
  ChevronDown,
  ChevronUp,
  BookmarkPlus,
  Trash2,
  Scissors,
  Eye,
} from 'lucide-react';
import {
  MENU_PRESETS,
  DEFAULT_PRESET_ID,
  loadCustomPresets,
  saveCustomPreset,
  deleteCustomPreset,
} from '../../data/menuPresets';
import {
  ModalDialog,
  ConfirmDialog,
  Button,
  TextInput,
  SelectInput,
  MoneyText,
  StatusBadge,
} from '../kit';
import { useToast } from '../Toast';

export default function MenuPresetsModal({
  isOpen,
  onClose,
  salonData,
  onLoadPreset,
  onClearMenu,
}) {
  const { error: toastError, success: toastSuccess } = useToast();
  const { salonInfo = {}, services = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';
  const activePresetId = salonInfo.activePresetId || DEFAULT_PRESET_ID;

  const [customPresets, setCustomPresets] = useState(() => loadCustomPresets());
  const [isSavingPreset, setIsSavingPreset] = useState(false);
  const [newPresetTitle, setNewPresetTitle] = useState('');
  const [newPresetSeason, setNewPresetSeason] = useState('Wedding / Festive');
  const [expandedPresetId, setExpandedPresetId] = useState(null);
  const [confirmPresetToLoad, setConfirmPresetToLoad] = useState(null);
  const [presetIdToDelete, setPresetIdToDelete] = useState(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const allPresets = useMemo(() => {
    const builtIn = Object.values(MENU_PRESETS);
    return [...builtIn, ...customPresets];
  }, [customPresets]);

  const handleSaveCurrentMenu = (e) => {
    e.preventDefault();
    if (!newPresetTitle.trim()) {
      toastError('Enter a preset title before saving.');
      return;
    }

    const saved = saveCustomPreset({
      title: newPresetTitle.trim(),
      seasonTag: newPresetSeason,
      services,
      badgeColor: 'brand',
      author: salonInfo.name || 'Salon Owner',
    });

    if (saved) {
      setCustomPresets(loadCustomPresets());
      setNewPresetTitle('');
      setIsSavingPreset(false);
      toastSuccess(`Saved "${saved.title}" menu preset.`);
    }
  };

  const handleConfirmDeletePreset = () => {
    if (!presetIdToDelete) return;
    deleteCustomPreset(presetIdToDelete);
    setCustomPresets(loadCustomPresets());
    setPresetIdToDelete(null);
  };

  const handleConfirmLoadPreset = () => {
    if (confirmPresetToLoad && onLoadPreset) {
      onLoadPreset(confirmPresetToLoad);
      setConfirmPresetToLoad(null);
      onClose?.();
    }
  };

  const handleConfirmBlankCanvas = () => {
    setConfirmClearOpen(false);
    onClearMenu?.();
    onClose?.();
  };

  return (
    <>
      <ModalDialog
        isOpen={isOpen}
        onClose={onClose}
        title="Seasonal menus & presets"
        subtitle="Switch menus for seasonal campaigns or save your current menu as a reusable snapshot"
        icon={Calendar}
        size="xl"
        footer={
          <div className="flex justify-end">
            <Button variant="secondary" onClick={onClose}>
              Done
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Save current menu */}
          <div className="pro-panel p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <BookmarkPlus className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                <span>Save current menu as preset</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Currently running <strong className="text-[var(--text-primary)] nums-tabular">{services.length} services</strong>. Save a snapshot to reload anytime.
              </p>
            </div>
            <Button
              variant={isSavingPreset ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => setIsSavingPreset((v) => !v)}
              className="shrink-0"
            >
              {isSavingPreset ? 'Cancel' : 'Save Snapshot'}
            </Button>
          </div>

          {isSavingPreset && (
            <form onSubmit={handleSaveCurrentMenu} className="pro-panel p-4 space-y-3">
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                New menu snapshot
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                  label="Preset title"
                  required
                  value={newPresetTitle}
                  onChange={(e) => setNewPresetTitle(e.target.value)}
                  placeholder="e.g. Festive Specials, Summer Tan Menu"
                />
                <SelectInput
                  label="Season or campaign tag"
                  value={newPresetSeason}
                  onChange={(e) => setNewPresetSeason(e.target.value)}
                >
                  <option value="Wedding / Festive">Wedding &amp; Festive</option>
                  <option value="Summer Defense">Summer Tan Defense</option>
                  <option value="Monsoon Scalp Care">Monsoon Scalp Care</option>
                  <option value="Everyday Standard">Everyday Standard</option>
                  <option value="Custom Festival">Custom Campaign</option>
                </SelectInput>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setIsSavingPreset(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Preset
                </Button>
              </div>
            </form>
          )}

          {/* Blank canvas option */}
          {onClearMenu && (
            <div className="p-4 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-2)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Scissors className="w-4 h-4 text-[var(--text-secondary)] shrink-0 mt-1" strokeWidth={1.5} />
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <span>Blank canvas</span>
                    <StatusBadge tone="info" label="0 services" />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Clear all active services to build a menu from scratch. Products, expenses, bills, and staff stay untouched.
                  </p>
                </div>
              </div>
              <Button
                variant="danger-soft"
                size="sm"
                onClick={() => setConfirmClearOpen(true)}
                className="shrink-0"
              >
                Start Blank Menu
              </Button>
            </div>
          )}

          {/* Presets list */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium text-[var(--text-secondary)]">
                Available catalogs ({allPresets.length})
              </h3>
              <span className="text-xs text-[var(--text-muted)]">
                Curated for Indian unisex salons
              </span>
            </div>

            <div className="space-y-3">
              {allPresets.map((preset) => {
                const isActive = activePresetId === preset.id;
                const isExpanded = expandedPresetId === preset.id;
                const serviceCount = preset.services?.length || 0;
                const avgTicket =
                  serviceCount > 0
                    ? Math.round(
                        preset.services.reduce(
                          (acc, s) => acc + Number(s.currentMenuPrice || 0),
                          0
                        ) / serviceCount
                      )
                    : 0;

                return (
                  <div
                    key={preset.id}
                    className={`pro-card p-4 space-y-3 ${
                      isActive ? 'border-[var(--brand-line)]' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                            <Layers className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>{preset.seasonTag || 'Catalog'}</span>
                          </span>
                          {preset.isCustom && (
                            <StatusBadge tone="info" label="Custom" />
                          )}
                          {isActive && <StatusBadge tone="healthy" label="Active menu" />}
                        </div>
                        <h4 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                          {preset.title}
                        </h4>
                        {preset.description && (
                          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                            {preset.description}
                          </p>
                        )}
                      </div>

                      <div className="text-right text-xs text-[var(--text-secondary)] nums-tabular shrink-0 space-y-0.5">
                        <div>
                          <strong className="text-[var(--text-primary)]">{serviceCount}</strong> services
                        </div>
                        <div>
                          Avg <MoneyText value={avgTicket} currency={curr} className="font-semibold" />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setExpandedPresetId(isExpanded ? null : preset.id)}
                      >
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{isExpanded ? 'Hide preview' : `Preview (${serviceCount})`}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </Button>

                      <div className="flex items-center gap-2">
                        {preset.isCustom && (
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete preset ${preset.title}`}
                            onClick={() => setPresetIdToDelete(preset.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-[var(--danger)]" />
                          </Button>
                        )}
                        <Button
                          variant={isActive ? 'secondary' : 'primary'}
                          size="sm"
                          onClick={() => setConfirmPresetToLoad(preset)}
                        >
                          {isActive ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Reload Preset</span>
                            </>
                          ) : (
                            <span>Load Menu</span>
                          )}
                        </Button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto">
                        {(preset.services || []).map((srv, idx) => (
                          <div
                            key={srv.id || idx}
                            className="p-2.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="text-[var(--text-muted)] truncate">{srv.category}</div>
                              <div className="font-medium text-[var(--text-primary)] truncate">
                                {srv.name}
                              </div>
                            </div>
                            <MoneyText
                              value={srv.currentMenuPrice}
                              currency={curr}
                              className="font-semibold shrink-0"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </ModalDialog>

      <ConfirmDialog
        isOpen={Boolean(confirmPresetToLoad)}
        onClose={() => setConfirmPresetToLoad(null)}
        onConfirm={handleConfirmLoadPreset}
        title={`Switch to ${confirmPresetToLoad?.title || 'preset'}?`}
        description={`Replaces your active service menu with ${confirmPresetToLoad?.services?.length || 0} services from this preset. Staff, expenses, products, clients, and sales bills remain untouched.`}
        confirmLabel="Load Preset Menu"
        tone="warning"
      />

      <ConfirmDialog
        isOpen={Boolean(presetIdToDelete)}
        onClose={() => setPresetIdToDelete(null)}
        onConfirm={handleConfirmDeletePreset}
        title="Delete custom menu preset?"
        description="Removes this saved preset snapshot from your browser. Active menu services stay unchanged."
        confirmLabel="Delete Preset"
        tone="danger"
      />

      <ConfirmDialog
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={handleConfirmBlankCanvas}
        title="Clear all menu services?"
        description="Removes all services from your active menu so you can build one from scratch. Products, expenses, staff, and sales history remain safe."
        confirmLabel="Clear Menu Services"
        tone="danger"
      />
    </>
  );
}
