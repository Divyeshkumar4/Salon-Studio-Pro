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
  const color = level === 'high' ? 'bg-[var(--success)]' : level === 'medium' ? 'bg-[var(--warning)]' : 'bg-[var(--text-muted)]';
  const label = level === 'high' ? 'High price surety — verified chemical recipe and hands-on styling time' : level === 'medium' ? 'Medium price surety — review chemical volume and stylist timing' : 'Preliminary estimate — incomplete chemical or labor cost data';
  return (
    <span className="inline-flex items-center" role="img" aria-label={label} title={`Price surety: ${label}`}>
      <span aria-hidden="true" className={`w-2 h-2 rounded-full ring-1 ring-[var(--border-strong)] ${color}`} />
    </span>
  );
}

/**
 * SmartPriceApply — v2 Graphite & Paper semantic token compliant.
 */
/** Full-width rationale panel. */
export function PriceSuggestionWhy({ suggestion, curr = '₹' }) {
  if (!suggestion || typeof suggestion !== 'object') return null;
  const reasons = Array.isArray(suggestion.proReasons) && suggestion.proReasons.length > 0
    ? suggestion.proReasons
    : (Array.isArray(suggestion.simpleReasons) ? suggestion.simpleReasons : []);
  if (reasons.length === 0) return null;
  return (
    <ul className="space-y-1 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] p-2.5 min-w-0 max-w-full overflow-hidden">
      {reasons.map((r, i) => (
        <li key={i} className="text-[11px] text-[var(--text-secondary)] leading-snug flex items-start gap-1.5 min-w-0">
          <span className="text-[var(--text-muted)] mt-px shrink-0">·</span>
          <span className="min-w-0 break-words [overflow-wrap:anywhere]">{r}</span>
        </li>
      ))}
      {num(suggestion.floorPrice, 0) > 0 && (
        <li className="text-[10px] text-[var(--text-muted)] leading-snug pt-1 border-t border-[var(--border-subtle)] break-words">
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
  layout = 'full',
  showPrice = true,
  whyExpanded = null,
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

  const riskBits = [];
  if (suggestion.isLargeHike) riskBits.push(`+${diffPct.toFixed(0)}% adjustment`);
  if (suggestion.barrierCrossed !== null && suggestion.barrierCrossed !== undefined) {
    riskBits.push(`crosses ${inr(suggestion.barrierCrossed, curr)} benchmark`);
  }
  if (suggestion.isFrequentSensitive) riskBits.push('regular client favorite');
  const riskShort = riskBits.length > 0 ? riskBits.join(' · ') : null;

  const applyTitle = `Set menu price to target ${inr(target, curr)} (+${inr(diff, curr)}, +${diffPct.toFixed(1)}%).${riskShort ? ` ${riskShort}.` : ''}${hasPhased ? ` Phased Step-1: ${inr(phased, curr)}.` : ''}`;

  if (layout === 'inline') {
    if (!showApply) {
      if (isKeep) {
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--success)]" title="At or above target margin — current menu price is protected.">
            <span>✓ Protected</span>
          </span>
        );
      }
      return <span className="text-[11px] text-[var(--text-muted)]">—</span>;
    }
    return (
      <span className="inline-flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={() => onApply && onApply(target)}
          title={applyTitle}
          aria-label={`Apply suggested target price ${inr(target, curr)}`}
          className="smart-apply-btn px-2.5 py-1.5 rounded-lg bg-[var(--brand)] hover:opacity-90 text-[var(--text-on-brand)] transition text-xs font-semibold flex items-center gap-1 min-h-[36px] focus-ring"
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
            className="smart-apply-btn px-2 py-1 rounded-md bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface-3)] text-[var(--text-secondary)] text-[10px] font-semibold border border-[var(--border-subtle)] transition focus-ring"
          >
            Step-1 {inr(phased, curr)}
          </button>
        )}
      </span>
    );
  }

  if (layout === 'side') {
    return (
      <div className="smart-side space-y-1 min-w-0 max-w-full overflow-hidden">
        {showPrice && (
          <>
            <div className="side-r flex items-center justify-end gap-1.5">
              <span className="text-[11px] text-[var(--text-secondary)] font-medium">{priceLabel}</span>
              <ConfidenceDot level={suggestion.confidence} />
              {isUrgent && <span className="text-[10px] font-bold text-[var(--danger)] uppercase tracking-wide">Fix Now</span>}
            </div>
            <div className="side-r text-right text-lg font-bold text-[var(--text-primary)] font-mono tabular-nums tracking-tight leading-none">
              {inr(target, curr)}
            </div>
          </>
        )}
        {showApply ? (
          <div className="side-r text-right text-[11px] font-mono min-w-0 break-words">
            {showPrice && <span className="text-[var(--text-muted)]">+{inr(diff, curr)} (+{diffPct.toFixed(0)}%) · </span>}
            <span className="font-semibold text-[var(--success)]">+{inr(profitGain, curr)} / client</span>
            {riskShort && <span className="block font-sans text-[var(--warning)] text-[10px] break-words">{riskShort}</span>}
          </div>
        ) : (
          <div className={`side-r text-right text-[11px] font-medium min-w-0 break-words ${isKeep ? 'text-[var(--success)]' : 'text-[var(--text-muted)]'}`}>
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
              className={`smart-apply-btn px-3 py-2 min-h-[36px] rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer active:scale-[0.97] focus-ring ${isUrgent ? 'bg-[var(--danger-fill)] hover:opacity-90 text-[var(--text-on-brand)]' : 'bg-[var(--brand)] hover:opacity-90 text-[var(--text-on-brand)]'}`}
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
                  className="smart-apply-btn text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
                >
                  Step-1 {inr(phased, curr)} →
                </button>
              )}
              <button
                type="button"
                onClick={toggleWhy}
                aria-expanded={showWhy}
                className="smart-why-toggle text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition flex items-center gap-0.5 cursor-pointer"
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
              className="smart-why-toggle p-1 -m-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] transition cursor-pointer"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showWhy ? 'rotate-180' : ''}`} />
            </button>
          </div>
        )}
        {!controlled && showWhy && <PriceSuggestionWhy suggestion={suggestion} curr={curr} />}
      </div>
    );
  }

  const containerTone = isUrgent
    ? 'border-[var(--danger-line)] bg-[var(--danger-soft)]'
    : isKeep
    ? 'border-[var(--success-line)] bg-[var(--success-soft)]'
    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-2)]';

  const whyToggleIcon = (
    <button
      type="button"
      onClick={toggleWhy}
      aria-expanded={showWhy}
      title="Inspect pricing rationale and economics"
      aria-label="Inspect pricing rationale and economics"
      className="smart-why-toggle p-1.5 -m-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] transition cursor-pointer"
    >
      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showWhy ? 'rotate-180' : ''}`} />
    </button>
  );

  return (
    <div className={`rounded-xl border px-3 py-2 min-w-0 max-w-full ${containerTone}`}>
      <div className="flex items-center justify-between gap-2 flex-wrap min-w-0">
        <div className="min-w-0 flex items-baseline gap-x-1.5 flex-wrap">
          {showPrice ? (
            <>
              <span className="text-[11px] text-[var(--text-secondary)] font-medium">{priceLabel}</span>
              <span className="text-base font-bold text-[var(--text-primary)] font-mono tabular-nums tracking-tight">
                {inr(target, curr)}
              </span>
              {diff > 0 ? (
                <span className="text-[11px] text-[var(--text-secondary)] font-mono">
                  +{inr(diff, curr)} (+{diffPct.toFixed(0)}%)
                </span>
              ) : (
                <span className={`text-[11px] font-medium ${isKeep ? 'text-[var(--success)]' : 'text-[var(--text-muted)]'}`}>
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
            <span className="text-[11px] font-mono font-semibold text-[var(--success)]">
              +{inr(profitGain, curr)} <span className="font-sans font-medium text-[var(--text-secondary)]">retained profit / client</span>
            </span>
          ) : (
            <span className={`text-[11px] font-medium ${isKeep ? 'text-[var(--success)]' : 'text-[var(--text-muted)]'}`}>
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
            <span className="text-[10px] font-bold text-[var(--danger)] uppercase tracking-wide">Fix Now</span>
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
                className={`smart-apply-btn px-3 py-2 min-h-[44px] rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer active:scale-[0.97] max-w-full break-words focus-ring ${isUrgent ? 'bg-[var(--danger-fill)] hover:opacity-90 text-[var(--text-on-brand)]' : 'bg-[var(--brand)] hover:opacity-90 text-[var(--text-on-brand)]'}`}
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
                  className="smart-apply-btn px-2.5 py-2 min-h-[44px] rounded-lg bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface-3)] text-[var(--text-secondary)] border border-[var(--border-subtle)] text-[11px] font-semibold transition cursor-pointer active:scale-[0.97] font-mono max-w-full break-words focus-ring"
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

      {showApply && (
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <span className="text-[10px] text-[var(--text-secondary)] truncate" title={riskShort || undefined}>
            {showPrice ? (
              <>Retains {inr(profitAfter, curr)} profit / client{hasPhased && Number.isFinite(phasedProfit) && <> · Step-1 retains {inr(phasedProfit, curr)}</>}{riskShort ? <span className="text-[var(--warning)]"> · {riskShort}</span> : null}</>
            ) : hasPhased ? (
              <>Step-1 {inr(phased, curr)} now → {inr(target, curr)} target{riskShort ? <span className="text-[var(--warning)]"> · {riskShort}</span> : null}</>
            ) : riskShort ? (
              <span className="text-[var(--warning)] inline-flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{riskShort}</span>
            ) : (
              <>Single-step adjustment to target</>
            )}
          </span>
          <button
            type="button"
            onClick={toggleWhy}
            aria-expanded={showWhy}
            className="smart-why-toggle shrink-0 text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition flex items-center gap-0.5 cursor-pointer"
          >
            <span>Why?</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${showWhy ? 'rotate-180' : ''}`} />
          </button>
        </div>
      )}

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
