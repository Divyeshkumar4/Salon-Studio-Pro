import React, { useState, useMemo } from 'react';
import {
  X,
  Sparkles,
  Layers,
  Check,
  Calendar,
  ChevronDown,
  ChevronUp,
  BookmarkPlus,
  Trash2,
  AlertTriangle,
  Scissors,
  Sun,
  CloudRain,
  Heart,
  TrendingUp,
  Eye,
} from 'lucide-react';
import {
  MENU_PRESETS,
  loadCustomPresets,
  saveCustomPreset,
  deleteCustomPreset,
} from '../../data/menuPresets';

export default function MenuPresetsModal({
  isOpen,
  onClose,
  salonData,
  onLoadPreset,
  onClearMenu,
}) {
  const { salonInfo = {}, services = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';
  const activePresetId = salonInfo.activePresetId || 'shiv-official';

  const [customPresets, setCustomPresets] = useState(() => loadCustomPresets());
  const [isSavingPreset, setIsSavingPreset] = useState(false);
  const [newPresetTitle, setNewPresetTitle] = useState('');
  const [newPresetSeason, setNewPresetSeason] = useState('Wedding / Festive');
  const [expandedPresetId, setExpandedPresetId] = useState(null);
  const [confirmPresetToLoad, setConfirmPresetToLoad] = useState(null);

  // Combine built-in presets + custom presets
  const allPresets = useMemo(() => {
    const builtIn = Object.values(MENU_PRESETS);
    return [...builtIn, ...customPresets];
  }, [customPresets]);

  const handleSaveCurrentMenu = (e) => {
    e.preventDefault();
    if (!newPresetTitle.trim()) return;

    const saved = saveCustomPreset({
      title: newPresetTitle.trim(),
      seasonTag: newPresetSeason,
      services,
      badgeColor: 'amber',
      author: salonInfo.name || 'Salon Owner',
    });

    if (saved) {
      setCustomPresets(loadCustomPresets());
      setNewPresetTitle('');
      setIsSavingPreset(false);
    }
  };

  const handleDeleteCustom = (presetId) => {
    if (window.confirm('Are you sure you want to delete this custom menu preset?')) {
      deleteCustomPreset(presetId);
      setCustomPresets(loadCustomPresets());
    }
  };

  const handleSelectPresetToLoad = (preset) => {
    setConfirmPresetToLoad(preset);
  };

  const handleConfirmLoad = (preset = null) => {
    const targetPreset = preset || confirmPresetToLoad;
    if (targetPreset && onLoadPreset) {
      onLoadPreset(targetPreset);
      setConfirmPresetToLoad(null);
      onClose();
    }
  };

  const getSeasonIcon = (tag = '') => {
    const lower = tag.toLowerCase();
    if (lower.includes('summer')) return <Sun className="w-4 h-4 text-amber-400" />;
    if (lower.includes('monsoon')) return <CloudRain className="w-4 h-4 text-blue-400" />;
    if (lower.includes('wedding') || lower.includes('festive')) return <Heart className="w-4 h-4 text-rose-400" />;
    if (lower.includes('everyday')) return <Scissors className="w-4 h-4 text-emerald-400" />;
    return <Layers className="w-4 h-4 text-gold-400" />;
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Seasonal Menu Presets"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto no-print"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#11131c] border border-white/[0.08] rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto max-h-[94dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#0e1017] border-b border-white/[0.06] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center text-gold-300 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-white truncate">
                Seasonal Menu Presets &amp; Indian Salon Catalogs
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 truncate">
                Switch menus instantly for Summer, Monsoon, Festive/Wedding season, or save your own custom rate cards.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* Action Row: Save Current Menu */}
          <div className="bg-[#0e1017] border border-white/[0.06] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <BookmarkPlus className="w-4 h-4 text-gold-400" />
                <span>Save Your Current Menu as a Preset</span>
              </span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Currently running <strong className="text-white">{services.length} services</strong> in your salon catalog. Save as a snapshot to reload anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsSavingPreset(!isSavingPreset)}
              className="px-3.5 py-2 bg-gold-500/15 hover:bg-gold-500/25 text-gold-200 border border-gold-500/30 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>{isSavingPreset ? 'Cancel' : 'Save Current Menu'}</span>
            </button>
          </div>

          {/* Save Drawer */}
          {isSavingPreset && (
            <form onSubmit={handleSaveCurrentMenu} className="p-4 rounded-2xl bg-[#0a0c12] border border-gold-500/30 space-y-3 animate-in fade-in duration-150">
              <h4 className="text-xs font-bold text-gold-300 uppercase tracking-wider">
                Create New Menu Preset Snapshot
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Preset Title *</label>
                  <input
                    type="text"
                    required
                    value={newPresetTitle}
                    onChange={(e) => setNewPresetTitle(e.target.value)}
                    placeholder="e.g. Diwali Festive Specials 2026, Summer Tan Menu"
                    className="w-full bg-[#11131c] border border-white/[0.08] focus:border-gold-500 text-white rounded-xl px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Season / Campaign Tag</label>
                  <select
                    value={newPresetSeason}
                    onChange={(e) => setNewPresetSeason(e.target.value)}
                    className="w-full bg-[#11131c] border border-white/[0.08] focus:border-gold-500 text-white rounded-xl px-3 py-2 text-xs outline-none cursor-pointer"
                  >
                    <option value="Wedding / Festive">💍 Wedding &amp; Festive Luxury</option>
                    <option value="Summer Defense">☀️ Summer Tan Defense &amp; Cooling</option>
                    <option value="Monsoon Scalp Care">🌧️ Monsoon Anti-Frizz &amp; Scalp Care</option>
                    <option value="Everyday Standard">✂️ Everyday Value &amp; High Velocity</option>
                    <option value="Custom Festival">🎉 Custom Festival / Campaign</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSavingPreset(false)}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.04] text-slate-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-slate-950 font-bold text-xs shadow-md transition"
                >
                  Save Preset
                </button>
              </div>
            </form>
          )}

          {/* Confirmation Alert when Loading */}
          {confirmPresetToLoad && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-amber-200">
                    Switch to "{confirmPresetToLoad.title}"?
                  </h4>
                  <p className="text-xs text-slate-300">
                    This will replace your active salon service catalog with{' '}
                    <strong className="text-white">{confirmPresetToLoad.services?.length || 0} services</strong> from this preset. Your staff, expenses, products, and historic sales records will remain untouched.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmPresetToLoad(null)}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.04] text-slate-300 hover:text-white text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLoad}
                  className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg transition cursor-pointer"
                >
                  Yes, Load This Menu
                </button>
              </div>
            </div>
          )}

          {/* Presets List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Available Catalogs &amp; Presets ({allPresets.length})
              </h4>
              <span className="text-[11px] text-slate-500">
                Curated for Indian Unisex, Men &amp; Women Salons
              </span>
            </div>

            {/* Fresh Start / Blank Slate Option */}
            {onClearMenu && (
              <div className="rounded-2xl border border-dashed border-white/[0.14] bg-[#0c0e16] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-slate-400 shrink-0 mt-0.5">
                    <Scissors className="w-4 h-4 text-slate-400" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      <span>Blank Canvas (Start Fresh)</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">0 services</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Clear all active services to build a custom menu from scratch. Products, expenses, and staff remain 100% safe.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to clear all services from your menu to start with a fresh, blank canvas?')) {
                      onClearMenu();
                      onClose();
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-500/30 text-xs font-semibold transition shrink-0 cursor-pointer active:scale-95"
                >
                  Start with Blank Menu
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              {allPresets.map((preset) => {
                const isActive = preset.id === activePresetId;
                const isExpanded = expandedPresetId === preset.id;
                const serviceCount = preset.services?.length || 0;
                const avgTicket = serviceCount > 0
                  ? Math.round(preset.services.reduce((sum, s) => sum + (Number(s.currentMenuPrice) || 0), 0) / serviceCount)
                  : 0;

                return (
                  <div
                    key={preset.id}
                    className={`rounded-2xl border transition-all p-4 sm:p-5 flex flex-col justify-between ${
                      isActive
                        ? 'bg-[#141622] border-gold-500/50 shadow-lg shadow-gold-500/5'
                        : 'bg-[#0e1017] border-white/[0.06] hover:border-white/[0.12]'
                    }`}
                  >
                    <div>
                      {/* Top Bar: Tag & Badges */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                            {getSeasonIcon(preset.seasonTag)}
                          </div>
                          <span className="text-xs font-bold text-gold-300">
                            {preset.seasonTag}
                          </span>
                          {preset.isCustom && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              Custom Preset
                            </span>
                          )}
                        </div>

                        {isActive ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5" />
                            <span>Currently Active Menu</span>
                          </span>
                        ) : null}
                      </div>

                      {/* Title & Description */}
                      <h4 className="text-base font-bold text-white group-hover:text-gold-200">
                        {preset.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {preset.description}
                      </p>

                      {/* Telemetry Pills */}
                      <div className="flex flex-wrap items-center gap-3 pt-3 mt-3 border-t border-white/[0.05] text-xs">
                        <span className="text-slate-400">
                          Services: <strong className="text-slate-200 font-mono">{serviceCount} items</strong>
                        </span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400">
                          Average Ticket: <strong className="text-gold-300 font-mono">{curr}{avgTicket}</strong>
                        </span>
                        {preset.targetMarket && (
                          <>
                            <span className="text-slate-500">•</span>
                            <span className="text-slate-400">
                              Target: <strong className="text-slate-300">{preset.targetMarket}</strong>
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-white/[0.05]">
                      <button
                        type="button"
                        onClick={() => setExpandedPresetId(isExpanded ? null : preset.id)}
                        className="text-xs text-slate-400 hover:text-white flex items-center gap-1 py-1 px-2 rounded-lg bg-white/[0.04] transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isExpanded ? 'Hide Services' : `Preview Services (${serviceCount})`}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>

                      <div className="flex items-center gap-2">
                        {preset.isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustom(preset.id)}
                            className="p-2 text-slate-400 hover:text-rose-400 rounded-xl hover:bg-rose-500/10 transition cursor-pointer"
                            title="Delete custom preset"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}

                        {isActive ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-emerald-400 font-semibold px-2 py-1">
                              Loaded in Catalog
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSelectPresetToLoad(preset)}
                              className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
                              title="Reload this preset to reset changes"
                            >
                              Reload
                            </button>
                          </div>
                        ) : confirmPresetToLoad?.id === preset.id ? (
                          <div className="flex items-center gap-2 p-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 animate-in fade-in duration-150">
                            <span className="text-xs text-amber-200 font-semibold px-1">Load {serviceCount} items?</span>
                            <button
                              type="button"
                              onClick={() => handleConfirmLoad(preset)}
                              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-md transition cursor-pointer active:scale-95"
                            >
                              Yes, Load Now
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmPresetToLoad(null)}
                              className="px-2 py-1 text-slate-400 hover:text-white text-xs font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSelectPresetToLoad(preset)}
                            className="px-3.5 py-1.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-slate-950 font-bold text-xs transition shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Load Preset Menu</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Expandable Services Preview Table */}
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-white/[0.05] space-y-2 max-h-60 overflow-y-auto pr-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                          {preset.services.map((srv, idx) => (
                            <div
                              key={srv.id || idx}
                              className="p-2 rounded-xl bg-[#0a0c12] border border-white/[0.04] flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
                                  {srv.category}
                                </span>
                                <span className="font-medium text-slate-200 truncate block">
                                  {srv.name}
                                </span>
                              </div>
                              <span className="font-mono font-bold text-gold-300 shrink-0">
                                {curr}{srv.currentMenuPrice}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
