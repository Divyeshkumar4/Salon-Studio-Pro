import React, { useState } from 'react';
import { Check, ChevronDown, AlertTriangle } from 'lucide-react';

const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
// Indian grouping (1,00,000) is wrong for $/€/£ — use en-US there.
const inr = (v, curr) => `${curr}${Math.round(num(v, 0)).toLocaleString(curr === '₹' ? 'en-IN' : 'en-US')}`;

/** Confidence as a quiet dot (full note lives in the Why panel). */
function ConfidenceDot({ level }) {
  const color = level === 'high' ? 'bg-emerald-400' : level === 'medium' ? 'bg-amber-400' : 'bg-slate-500';
  const label = level === 'high' ? 'High price surety — verified chemical recipe and hands-on styling time' : level === 'medium' ? 'Medium price surety — review chemical volume and stylist timing' : 'Preliminary estimate — incomplete chemical or labor cost data';
  return (
    <span className="inline-flex items-center" role="img" aria-label={label} title={`Price surety: ${label}`}>
      <span aria-hidden="true" className={`w-2 h-2 rounded-full ring-1 ring-black/40 ${color}`} />
    </span>
  );
}

/**
 * SmartPriceApply — one compact premium suggestion strip.
 * Replaces every bare "Target Price + Apply" pair across the app.
 *
 * Design contract (premium + compact):
 * - Collapsed: 1 row when nothing to do (keep/review), 2 rows when a
 *   raise is suggested. No stacked full-width boxes, no triple badges.
 * - Quiet surface; depth on demand via the Why panel + hover titles.
 * - Never auto-lowers a healthy over-target price (Apply hidden).
 * - Trivial diffs (<₹5 and <1%) stay silent. Large hikes (>25%) get a
 *   compact Step-1 button instead of a second full-width block.
 * - `showPrice={false}` lets the parent own the price display (avoids
 *   showing the same number twice on dense cards); the strip then owns
 *   only the action + rationale.
 */
/** Full-width rationale panel. Parents render this BELOW the price row so long
 *  sentences never squeeze into (or overlap) the narrow side column. */
export function PriceSuggestionWhy({ suggestion, curr = '₹' }) {
  if (!suggestion || typeof suggestion !== 'object') return null;
  const reasons = Array.isArray(suggestion.proReasons) && suggestion.proReasons.length > 0
    ? suggestion.proReasons
    : (Array.isArray(suggestion.simpleReasons) ? suggestion.simpleReasons : []);
  if (reasons.length === 0) return null;
  return (
    <ul className="space-y-1 rounded-lg bg-black/25 border border-white/[0.05] p-2.5 min-w-0 max-w-full overflow-hidden">
      {reasons.map((r, i) => (
        <li key={i} className="text-[11px] text-slate-400 leading-snug flex items-start gap-1.5 min-w-0">
          <span className="text-slate-500 mt-px shrink-0">·</span>
          <span className="min-w-0 break-words [overflow-wrap:anywhere]">{r}</span>
        </li>
      ))}
      {num(suggestion.floorPrice, 0) > 0 && (
        <li className="text-[10px] text-slate-400/90 leading-snug pt-1 border-t border-white/[0.05] break-words">
          Minimum Floor {inr(suggestion.floorPrice, curr)} · Premium Benchmark {inr(suggestion.premiumPrice, curr)} · 10 Client Visits ≈ +{inr(suggestion.gainPer10Bookings, curr)} Retained Profit
        </li>
      )}
    </ul>
  );
}

export default function SmartPriceApply({
  suggestion,
  curr = '₹',
  onApply,
  layout = 'full', // 'full' (cards/modals) | 'side' (right column beside menu price) | 'inline' (table cell)
  showPrice = true, // false when the parent already displays the target price
  whyExpanded = null, // controlled Why state (parent renders <PriceSuggestionWhy/> full-width below the row)
  onWhyToggle = null,
}) {
  const [internalWhy, setInternalWhy] = useState(false);
  const controlled = typeof onWhyToggle === 'function';
  const showWhy = controlled ? !!whyExpanded : internalWhy;
  const toggleWhy = () => {
    if (controlled) onWhyToggle();
    else setInternalWhy((v) => !v);
  };
  if (!suggestion || typeof suggestion !== 'object') return null;

  const target = num(suggestion.targetPrice, 0);
  const current = num(suggestion.currentPrice, 0);
  const diff = num(suggestion.diff, target - current);
  const diffPct = num(suggestion.diffPct, 0);
  const phased = suggestion.phasedPrice !== null && suggestion.phasedPrice !== undefined
    ? num(suggestion.phasedPrice, NaN)
    : NaN;
  const hasPhased = suggestion.hasPhasedOption && Number.isFinite(phased);
  const showApply = !!suggestion.shouldShowApply && target > 0 && diff > 0;
  const action = suggestion.action || 'review';
  const profitAfter = num(suggestion.profitAfter, 0);
  const profitGain = num(suggestion.profitGain, 0);
  const phasedProfit = num(suggestion.profitAfterPhased, NaN);
  const priceLabel = 'Target';

  const isKeep = action === 'keep';
  const isUrgent = action === 'fix-urgent' || action === 'fix-urgent-phased';

  // Terse risk summary for the micro row (detail lives in Why panel).
  const riskBits = [];
  if (suggestion.isLargeHike) riskBits.push(`+${diffPct.toFixed(0)}% adjustment`);
  if (suggestion.barrierCrossed !== null && suggestion.barrierCrossed !== undefined) {
    riskBits.push(`crosses ${inr(suggestion.barrierCrossed, curr)} benchmark`);
  }
  if (suggestion.isFrequentSensitive) riskBits.push('regular client favorite');
  const riskShort = riskBits.length > 0 ? riskBits.join(' · ') : null;

  const applyTitle = `Set menu price to target ${inr(target, curr)} (+${inr(diff, curr)}, +${diffPct.toFixed(1)}%).${riskShort ? ` ${riskShort}.` : ''}${hasPhased ? ` Phased Step-1: ${inr(phased, curr)}.` : ''}`;

  // ---- Inline layout: dense table action cells ----
  if (layout === 'inline') {
    if (!showApply) {
      if (isKeep) {
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300/90" title="At or above target margin — current menu price is protected.">
            <span>✓ Protected</span>
          </span>
        );
      }
      return <span className="text-[11px] text-slate-500">—</span>;
    }
    return (
      <span className="inline-flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={() => onApply && onApply(target)}
          title={applyTitle}
          aria-label={`Apply suggested target price ${inr(target, curr)}`}
          className="smart-apply-btn px-2.5 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#08090c] transition text-xs font-semibold flex items-center gap-1 min-h-[36px]"
        >
          <Check className="w-3.5 h-3.5" />
          <span className="font-mono">{inr(target, curr)}</span>
        </button>
        {hasPhased && (
          <button
            type="button"
            onClick={() => onApply && onApply(phased)}
            title="Step-1 caps the single-step increase at 25% to protect client retention"
            aria-label={`Apply gentler step-1 price ${inr(phased, curr)}`}
            className="smart-apply-btn px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold border border-slate-700 transition"
          >
            Step-1 {inr(phased, curr)}
          </button>
        )}
      </span>
    );
  }

  // ---- Side layout: right-column companion beside Current Menu Price ----
  if (layout === 'side') {
    return (
      <div className="smart-side space-y-1 min-w-0 max-w-full overflow-hidden">
        {showPrice && (
          <>
            <div className="side-r flex items-center justify-end gap-1.5">
              <span className="text-[11px] text-slate-400 font-medium">{priceLabel}</span>
              <ConfidenceDot level={suggestion.confidence} />
              {isUrgent && <span className="text-[10px] font-bold text-rose-300 uppercase tracking-wide">Fix Now</span>}
            </div>
            <div className="side-r text-right text-lg font-bold text-white font-mono tabular-nums tracking-tight leading-none">
              {inr(target, curr)}
            </div>
          </>
        )}
        {showApply ? (
          <div className="side-r text-right text-[11px] font-mono min-w-0 break-words">
            {showPrice && <span className="text-slate-400">+{inr(diff, curr)} (+{diffPct.toFixed(0)}%) · </span>}
            <span className="font-semibold text-emerald-400/90">+{inr(profitGain, curr)} / client</span>
            {riskShort && <span className="block font-sans text-amber-300/80 text-[10px] break-words">{riskShort}</span>}
          </div>
        ) : (
          <div className={`side-r text-right text-[11px] font-medium min-w-0 break-words ${isKeep ? 'text-emerald-400/90' : 'text-slate-500'}`}>
            {isKeep
              ? '✓ Protected'
              : action === 'review-lower'
                ? '· Above Target (Protected)'
                : action === 'review'
                  ? '· Review Costs'
                  : '· On Target'}
          </div>
        )}
        {showApply ? (
          <div className="side-r flex flex-col items-end gap-1">
            <button
              type="button"
              onClick={() => onApply && onApply(target)}
              title={applyTitle}
              aria-label={`Apply suggested target price ${inr(target, curr)}`}
              className={`smart-apply-btn px-3 py-2 min-h-[36px] rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer active:scale-[0.97] ${isUrgent ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-gold-500 hover:bg-gold-400 text-[#08090c]'}`}
            >
              <Check className="w-3.5 h-3.5" />
              <span className="font-mono">{inr(target, curr)}</span>
            </button>
            <div className="side-r flex items-center justify-end gap-2">
              {hasPhased && (
                <button
                  type="button"
                  onClick={() => onApply && onApply(phased)}
                  title="Step-1 caps the single-step increase at 25% for client retention"
                  aria-label={`Apply gentler step-1 price ${inr(phased, curr)}`}
                  className="smart-apply-btn text-[10px] font-semibold text-slate-400 hover:text-slate-200 transition cursor-pointer"
                >
                  Step-1 {inr(phased, curr)} →
                </button>
              )}
              <button
                type="button"
                onClick={toggleWhy}
                aria-expanded={showWhy}
                className="smart-why-toggle text-[10px] font-semibold text-slate-400 hover:text-slate-200 transition flex items-center gap-0.5 cursor-pointer"
              >
                <span>Why?</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showWhy ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>
        ) : (
          <div className="side-r flex items-center justify-end">
            <button
              type="button"
              onClick={toggleWhy}
              aria-expanded={showWhy}
              title="Inspect pricing rationale and economics"
              aria-label="Inspect pricing rationale and economics"
              className="smart-why-toggle p-1 -m-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition cursor-pointer"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showWhy ? 'rotate-180' : ''}`} />
            </button>
          </div>
        )}
        {/* Panel lives full-width in the parent when controlled; inline fallback otherwise */}
        {!controlled && showWhy && <PriceSuggestionWhy suggestion={suggestion} curr={curr} />}
      </div>
    );
  }

  // ---- Full layout: premium compact strip ----
  const containerTone = isUrgent
    ? 'border-rose-500/25 bg-rose-500/[0.05]'
    : isKeep
    ? 'border-emerald-500/15 bg-emerald-500/[0.04]'
    : 'border-white/[0.06] bg-white/[0.02]';

  const whyToggleIcon = (
    <button
      type="button"
      onClick={toggleWhy}
      aria-expanded={showWhy}
      title="Inspect pricing rationale and economics"
      aria-label="Inspect pricing rationale and economics"
      className="smart-why-toggle p-1.5 -m-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition cursor-pointer"
    >
      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showWhy ? 'rotate-180' : ''}`} />
    </button>
  );

  return (
    <div className={`rounded-xl border px-3 py-2 min-w-0 max-w-full ${containerTone}`}>
      {/* Main row: price + action — wraps on 320px phones, never overflows */}
      <div className="flex items-center justify-between gap-2 flex-wrap min-w-0">
        <div className="min-w-0 flex items-baseline gap-x-1.5 flex-wrap">
          {showPrice ? (
            <>
              <span className="text-[11px] text-slate-400 font-medium">{priceLabel}</span>
              <span className="text-base font-bold text-white font-mono tabular-nums tracking-tight">
                {inr(target, curr)}
              </span>
              {diff > 0 ? (
                <span className="text-[11px] text-slate-400 font-mono">
                  +{inr(diff, curr)} (+{diffPct.toFixed(0)}%)
                </span>
              ) : (
                <span className={`text-[11px] font-medium ${isKeep ? 'text-emerald-400/90' : 'text-slate-500'}`}>
                  {isKeep
                    ? '· Protected'
                    : action === 'review-lower'
                      ? '· Above Target (Protected)'
                      : action === 'review'
                        ? '· Review Costs'
                        : '· On Target'}
                </span>
              )}
            </>
          ) : showApply ? (
            <span className="text-[11px] font-mono font-semibold text-emerald-400/90">
              +{inr(profitGain, curr)} <span className="font-sans font-medium text-emerald-400/70">retained profit / client</span>
            </span>
          ) : (
            <span className={`text-[11px] font-medium ${isKeep ? 'text-emerald-400/90' : 'text-slate-500'}`}>
              {isKeep
                ? '✓ Protected'
                : action === 'review-lower'
                  ? '· Above Target (Protected)'
                  : action === 'review'
                    ? '· Review costs before changing'
                    : '· On Target'}
            </span>
          )}
          <ConfidenceDot level={suggestion.confidence} />
          {isUrgent && (
            <span className="text-[10px] font-bold text-rose-300 uppercase tracking-wide">Fix Now</span>
          )}
        </div>
        <div className="shrink-0 flex items-center gap-1.5">
          {showApply ? (
            <>
              <button
                type="button"
                onClick={() => onApply && onApply(target)}
                title={applyTitle}
                aria-label={`Apply suggested target price ${inr(target, curr)}`}
                className={`smart-apply-btn px-3 py-2 min-h-[44px] rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer active:scale-[0.97] max-w-full break-words ${isUrgent ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-gold-500 hover:bg-gold-400 text-[#08090c]'}`}
              >
                <Check className="w-3.5 h-3.5" />
                <span className="font-mono">{inr(target, curr)}</span>
              </button>
              {hasPhased && (
                <button
                  type="button"
                  onClick={() => onApply && onApply(phased)}
                  title="Step-1 caps the single-step increase at 25% to protect client retention"
                  aria-label={`Apply gentler step-1 price ${inr(phased, curr)}`}
                  className="smart-apply-btn px-2.5 py-2 min-h-[44px] rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/10 text-[11px] font-semibold transition cursor-pointer active:scale-[0.97] font-mono max-w-full break-words"
                >
                  {inr(phased, curr)}
                </button>
              )}
            </>
          ) : (
            whyToggleIcon
          )}
        </div>
      </div>

      {/* Micro row: context + Why (only when an action is suggested) */}
      {showApply && (
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <span className="text-[10px] text-slate-400 truncate" title={riskShort || undefined}>
            {showPrice ? (
              <>Retains {inr(profitAfter, curr)} profit / client{hasPhased && Number.isFinite(phasedProfit) && <> · Step-1 retains {inr(phasedProfit, curr)}</>}{riskShort ? <span className="text-amber-300/80"> · {riskShort}</span> : null}</>
            ) : hasPhased ? (
              <>Step-1 {inr(phased, curr)} now → {inr(target, curr)} target{riskShort ? <span className="text-amber-300/80"> · {riskShort}</span> : null}</>
            ) : riskShort ? (
              <span className="text-amber-300/80 inline-flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{riskShort}</span>
            ) : (
              <>Single-step adjustment to target</>
            )}
          </span>
          <button
            type="button"
            onClick={toggleWhy}
            aria-expanded={showWhy}
            className="smart-why-toggle shrink-0 text-[10px] font-semibold text-slate-400 hover:text-slate-200 transition flex items-center gap-0.5 cursor-pointer"
          >
            <span>Why?</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${showWhy ? 'rotate-180' : ''}`} />
          </button>
        </div>
      )}

      {/* Why panel: rationale on demand (full-width below when controlled by parent) */}
      {showWhy && (controlled
        ? null
        : <div className="mt-1.5"><PriceSuggestionWhy suggestion={suggestion} curr={curr} /></div>
      )}
    </div>
  );
}

/** Compact portfolio fixer bar content: real rupee impact, not just counts. */
export function FixAllImpactLine({ plan, curr = '₹' }) {
  if (!plan || plan.fixableCount === 0) return null;
  return (
    <span>
      Recoverable profit: +{inr(plan.totalGainPerBooking, curr)} per client booking cycle (+{inr(plan.totalGainPer10Bookings, curr)} per 10 cycles){plan.phasedCount > 0 ? ` • ${plan.phasedCount} phased safely` : ''}.
    </span>
  );
}
