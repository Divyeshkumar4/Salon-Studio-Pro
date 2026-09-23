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
  const label = level === 'high' ? 'High price surety' : level === 'medium' ? 'Medium price surety — verify recipe and timing' : 'Low price surety — check costs first';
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
 *
 * Dual-mode: simple uses "Safe / kept per client", pro uses
 * "Target / margin". Simple copy contains zero costing jargon.
 */
/** Full-width rationale panel. Parents render this BELOW the price row so long
 *  sentences never squeeze into (or overlap) the narrow side column. */
export function PriceSuggestionWhy({ suggestion, curr = '₹', userMode = 'pro' }) {
  if (!suggestion || typeof suggestion !== 'object') return null;
  const isSimple = userMode === 'simple';
  const reasons = isSimple
    ? (Array.isArray(suggestion.simpleReasons) ? suggestion.simpleReasons : [])
    : (Array.isArray(suggestion.proReasons) ? suggestion.proReasons : []);
  if (reasons.length === 0) return null;
  return (
    <ul className="space-y-1 rounded-lg bg-black/25 border border-white/[0.05] p-2.5 min-w-0 max-w-full overflow-hidden">
      {reasons.map((r, i) => (
        <li key={i} className="text-[11px] text-slate-400 leading-snug flex items-start gap-1.5 min-w-0">
          <span className="text-slate-500 mt-px shrink-0">·</span>
          <span className="min-w-0 break-words [overflow-wrap:anywhere]">{r}</span>
        </li>
      ))}
      {!isSimple && num(suggestion.floorPrice, 0) > 0 && (
        <li className="text-[10px] text-slate-500 leading-snug pt-1 border-t border-white/[0.05] break-words">
          Floor {inr(suggestion.floorPrice, curr)} · Ceiling {inr(suggestion.premiumPrice, curr)} · 10 bookings ≈ +{inr(suggestion.gainPer10Bookings, curr)}
        </li>
      )}
    </ul>
  );
}

export default function SmartPriceApply({
  suggestion,
  curr = '₹',
  userMode = 'pro',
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
  const isSimple = userMode === 'simple';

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
  const priceLabel = isSimple ? 'Safe' : 'Target';

  const isKeep = action === 'keep';
  const isUrgent = action === 'fix-urgent' || action === 'fix-urgent-phased';

  // Terse risk summary for the micro row (detail lives in Why panel).
  const riskBits = [];
  if (suggestion.isLargeHike) riskBits.push(`+${diffPct.toFixed(0)}% jump`);
  if (suggestion.barrierCrossed !== null && suggestion.barrierCrossed !== undefined) {
    riskBits.push(`crosses ${inr(suggestion.barrierCrossed, curr)}`);
  }
  if (suggestion.isFrequentSensitive) riskBits.push('regulars notice');
  const riskShort = riskBits.length > 0 ? riskBits.join(' · ') : null;

  const applyTitle = isSimple
    ? `Charge ${inr(target, curr)} (now ${inr(current, curr)}). You would keep ${inr(profitAfter, curr)} per client.${hasPhased ? ` Big jump — Step-1 ${inr(phased, curr)} is gentler.` : ''}`
    : `Set to target ${inr(target, curr)} (+${inr(diff, curr)}, +${diffPct.toFixed(1)}%).${riskShort ? ` ${riskShort}.` : ''}${hasPhased ? ` Phased Step-1: ${inr(phased, curr)}.` : ''}`;

  // ---- Inline layout: dense table action cells (unchanged, already compact) ----
  if (layout === 'inline') {
    if (!showApply) {
      if (isKeep) {
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300/90" title="At or above target — keeping current price protects revenue.">
            <span>✓ Keep</span>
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
          aria-label={`Apply suggested price ${inr(target, curr)}`}
          className="smart-apply-btn px-2.5 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-[#1a1408] transition text-xs font-semibold flex items-center gap-1 min-h-[36px]"
        >
          <Check className="w-3.5 h-3.5" />
          <span className="font-mono">{inr(target, curr)}</span>
        </button>
        {hasPhased && (
          <button
            type="button"
            onClick={() => onApply && onApply(phased)}
            title={isSimple ? `Gentler first step now, full safe price next month` : `Step-1 caps the single-step hike at 25%`}
            aria-label={`Apply gentler step-1 price ${inr(phased, curr)}`}
            className="smart-apply-btn px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold border border-slate-700 transition"
          >
            Step-1 {inr(phased, curr)}
          </button>
        )}
      </span>
    );
  }

  // ---- Side layout: bare right-column companion beside Current Menu Price ----
  // No container box — lives inside the parent's 2-col price row exactly like
  // the original Menu/Target split, so cards gain zero full-width rows.
  if (layout === 'side') {
    return (
      <div className="smart-side space-y-1 min-w-0 max-w-full overflow-hidden">
        {showPrice && (
          <>
            <div className="side-r flex items-center justify-end gap-1.5">
              <span className="text-[11px] text-slate-500">{priceLabel}</span>
              <ConfidenceDot level={suggestion.confidence} />
              {isUrgent && <span className="text-[10px] font-bold text-rose-300/90 uppercase tracking-wide">Fix now</span>}
            </div>
            <div className="side-r text-right text-lg font-bold text-white font-mono tabular-nums tracking-tight leading-none">
              {inr(target, curr)}
            </div>
          </>
        )}
        {showApply ? (
          <div className="side-r text-right text-[11px] font-mono min-w-0 break-words">
            {showPrice && <span className="text-slate-400">+{inr(diff, curr)} (+{diffPct.toFixed(0)}%) · </span>}
            <span className="font-semibold text-emerald-400/90">+{inr(profitGain, curr)}/client</span>
            {riskShort && <span className="block font-sans text-amber-300/80 text-[10px] break-words">{riskShort}</span>}
          </div>
        ) : (
          <div className={`side-r text-right text-[11px] font-medium min-w-0 break-words ${isKeep ? 'text-emerald-400/90' : 'text-slate-500'}`}>
            {isKeep
              ? (isSimple ? '✓ Keep it' : '✓ Keep')
              : action === 'review-lower'
                ? (isSimple ? '· Above safe — keep' : '· Above target — keep')
                : action === 'review'
                  ? '· Check costs'
                  : '· On target'}
          </div>
        )}
        {showApply ? (
          <div className="side-r flex flex-col items-end gap-1">
            <button
              type="button"
              onClick={() => onApply && onApply(target)}
              title={applyTitle}
              aria-label={`Apply suggested price ${inr(target, curr)}`}
              className={`smart-apply-btn px-3 py-2 min-h-[36px] rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer active:scale-[0.97] ${isUrgent ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-gold-500 hover:bg-gold-400 text-[#1a1408]'}`}
            >
              <Check className="w-3.5 h-3.5" />
              <span className="font-mono">{inr(target, curr)}</span>
            </button>
            <div className="side-r flex items-center justify-end gap-2">
              {hasPhased && (
                <button
                  type="button"
                  onClick={() => onApply && onApply(phased)}
                  title={isSimple ? 'Gentler first step now, full safe price next month' : 'Step-1 caps the single-step hike at 25%'}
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
                className="smart-why-toggle text-[10px] font-semibold text-slate-500 hover:text-slate-300 transition flex items-center gap-0.5 cursor-pointer"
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
              title={isSimple ? 'Why this price?' : 'Why this target?'}
              aria-label={isSimple ? 'Why this price?' : 'Why this target?'}
              className="smart-why-toggle p-1 -m-1 rounded-md text-slate-500 hover:text-slate-300 hover:bg-white/[0.04] transition cursor-pointer"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showWhy ? 'rotate-180' : ''}`} />
            </button>
          </div>
        )}
        {/* Panel lives full-width in the parent when controlled; inline fallback otherwise */}
        {!controlled && showWhy && <PriceSuggestionWhy suggestion={suggestion} curr={curr} userMode={userMode} />}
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
      title={isSimple ? 'Why this price?' : 'Why this target?'}
      aria-label={isSimple ? 'Why this price?' : 'Why this target?'}
      className="smart-why-toggle p-1.5 -m-1 rounded-md text-slate-500 hover:text-slate-300 hover:bg-white/[0.04] transition cursor-pointer"
    >
      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showWhy ? 'rotate-180' : ''}`} />
    </button>
  );

  return (
    <div className={`rounded-xl border px-3 py-2 ${containerTone}`}>
      {/* Main row: price + action */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex items-baseline gap-x-1.5 flex-wrap">
          {showPrice ? (
            <>
              <span className="text-[11px] text-slate-500">{priceLabel}</span>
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
                    ? (isSimple ? '· Keep it' : '· Keep')
                    : action === 'review-lower'
                      ? (isSimple ? '· Above safe — keep' : '· Above target — keep')
                      : action === 'review'
                        ? '· Check costs'
                        : '· On target'}
                </span>
              )}
            </>
          ) : showApply ? (
            <span className="text-[11px] font-mono font-semibold text-emerald-400/90">
              +{inr(profitGain, curr)} <span className="font-sans font-medium text-emerald-400/70">more/client</span>
            </span>
          ) : (
            <span className={`text-[11px] font-medium ${isKeep ? 'text-emerald-400/90' : 'text-slate-500'}`}>
              {isKeep
                ? (isSimple ? '✓ Priced right' : '✓ Keep')
                : action === 'review-lower'
                  ? (isSimple ? '· Above safe — keep' : '· Above target — keep')
                  : action === 'review'
                    ? '· Check costs before changing'
                    : '· On target'}
            </span>
          )}
          <ConfidenceDot level={suggestion.confidence} />
          {isUrgent && (
            <span className="text-[10px] font-bold text-rose-300/90 uppercase tracking-wide">Fix now</span>
          )}
        </div>
        <div className="shrink-0 flex items-center gap-1.5">
          {showApply ? (
            <>
              <button
                type="button"
                onClick={() => onApply && onApply(target)}
                title={applyTitle}
                aria-label={`Apply suggested price ${inr(target, curr)}`}
                className={`smart-apply-btn px-3 py-2 min-h-[36px] rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer active:scale-[0.97] ${isUrgent ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-gold-500 hover:bg-gold-400 text-[#1a1408]'}`}
              >
                <Check className="w-3.5 h-3.5" />
                <span className="font-mono">{inr(target, curr)}</span>
              </button>
              {hasPhased && (
                <button
                  type="button"
                  onClick={() => onApply && onApply(phased)}
                  title={isSimple ? 'Gentler first step now, full safe price next month' : 'Step-1 caps the single-step hike at 25%'}
                  aria-label={`Apply gentler step-1 price ${inr(phased, curr)}`}
                  className="smart-apply-btn px-2.5 py-2 min-h-[36px] rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/10 text-[11px] font-semibold transition cursor-pointer active:scale-[0.97] font-mono"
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
              <>Keeps {inr(profitAfter, curr)}/client{hasPhased && Number.isFinite(phasedProfit) && <> · Step-1 keeps {inr(phasedProfit, curr)}</>}{riskShort ? <span className="text-amber-300/80"> · {riskShort}</span> : null}</>
            ) : hasPhased ? (
              <>Step-1 {inr(phased, curr)} now → {inr(target, curr)} next month{riskShort ? <span className="text-amber-300/80"> · {riskShort}</span> : null}</>
            ) : riskShort ? (
              <span className="text-amber-300/80 inline-flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{riskShort}</span>
            ) : (
              <>One step to target</>
            )}
          </span>
          <button
            type="button"
            onClick={toggleWhy}
            aria-expanded={showWhy}
            className="smart-why-toggle shrink-0 text-[10px] font-semibold text-slate-500 hover:text-slate-300 transition flex items-center gap-0.5 cursor-pointer"
          >
            <span>Why?</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${showWhy ? 'rotate-180' : ''}`} />
          </button>
        </div>
      )}

      {/* Why panel: rationale on demand (full-width below when controlled by parent) */}
      {showWhy && (controlled
        ? null
        : <div className="mt-1.5"><PriceSuggestionWhy suggestion={suggestion} curr={curr} userMode={userMode} /></div>
      )}
    </div>
  );
}

/** Compact portfolio fixer bar content: real rupee impact, not just counts. */
export function FixAllImpactLine({ plan, curr = '₹', isSimple = true }) {
  if (!plan || plan.fixableCount === 0) return null;
  return (
    <span>
      {isSimple
        ? <>Fix all {plan.fixableCount} below-safe services ≈ +{inr(plan.totalGainPerBooking, curr)} kept per round of bookings{plan.phasedCount > 0 ? ` (${plan.phasedCount} are big jumps — Step-1 advised)` : ''}.</>
        : <>Recoverable +{inr(plan.totalGainPerBooking, curr)}/booking cycle (+{inr(plan.totalGainPer10Bookings, curr)} per 10 cycles){plan.phasedCount > 0 ? ` • ${plan.phasedCount} phased` : ''}.</>}
    </span>
  );
}
