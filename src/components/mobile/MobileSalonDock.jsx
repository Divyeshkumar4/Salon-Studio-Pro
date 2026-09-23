import React from 'react';
import { AlertOctagon, CheckCircle2, ArrowRight } from 'lucide-react';

/**
 * MobileSalonDock — phones-only alert banner (<768px via `md:hidden` at call site).
 * ROLE (owns ONE job): loss/thin alert + one-tap Fix. Nothing else.
 * Quote lives ONLY in the bottom thumb bar — the dock never duplicates it,
 * so staff learn: "red banner = fix, bottom bar = quote."
 *
 * Sticky ONLY when action is needed (loss / thin). When healthy it renders
 * a compact non-sticky status with NO button (bottom bar already quotes).
 *
 * Desktop is untouched: this component is never rendered on md+ screens.
 */
export default function MobileSalonDock({
  lossCount = 0,
  thinCount = 0,
  healthyCount = 0,
  onFixLosses,
  onOpenQuote, // kept for API compat — Quote now lives only in bottom bar
  isEstimatorOpen = false, // kept for API compat — see above
}) {
  void onOpenQuote;
  void isEstimatorOpen;
  const needsFix = lossCount > 0;
  const needsPolish = !needsFix && thinCount > 0;
  const needsAttention = needsFix || needsPolish;
  const total = Math.max(1, lossCount + thinCount + healthyCount);
  const healthyPct = Math.round((healthyCount / total) * 100);

  return (
    <div
      className={`md:hidden -mx-3 px-3 pt-2 no-print ${
        needsAttention
          ? 'sticky top-[calc(108px+env(safe-area-inset-top,0px))] z-20 pb-2 bg-gradient-to-b from-[#0c0a09] via-[#0c0a09]/95 to-transparent'
          : 'relative z-0 pb-1 bg-transparent'
      }`}
    >
      <div
        className={`rounded-2xl border shadow-lg backdrop-blur-xl ${
          needsFix
            ? 'p-3 bg-rose-950/70 border-rose-500/40 shadow-black/40'
            : needsPolish
              ? 'p-3 bg-amber-950/50 border-amber-500/30 shadow-black/30'
              : 'p-2.5 bg-emerald-950/40 border-emerald-500/25 shadow-black/30'
        }`}
      >
        <div className="flex items-center gap-3">
          {/* Status icon */}
          <div
            className={`rounded-2xl flex items-center justify-center shrink-0 border ${
              needsFix
                ? 'w-11 h-11 bg-rose-500/20 text-rose-200 border-rose-500/40'
                : needsPolish
                  ? 'w-11 h-11 bg-amber-500/15 text-amber-200 border-amber-500/30'
                  : 'w-9 h-9 bg-emerald-500/15 text-emerald-200 border-emerald-500/30'
            }`}
          >
            {needsAttention ? (
              <AlertOctagon className="w-5 h-5" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
          </div>

          {/* Status copy — plain English, professional and clear */}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-white leading-tight truncate">
              {needsFix
                ? `${lossCount} Below Cost — Action Needed`
                : needsPolish
                  ? `${thinCount} Narrow Margins — Review`
                  : 'All Menu Prices Protect Profit'}
            </p>
            <p className="text-[11px] text-slate-300 leading-tight mt-0.5 truncate">
              {needsFix
                ? 'Current pricing does not cover delivery costs'
                : needsPolish
                  ? 'Covers direct costs with tight margin buffer'
                  : `${healthyCount} services protect target margins`}
            </p>
          </div>

          {/* One-thumb action: Fix ONLY. Quote is bottom-bar's job — no duplicate
              here, so the banner never competes with the thumb bar. */}
          <div className="shrink-0 flex items-center gap-2">
            {needsAttention ? (
              <button
                type="button"
                onClick={onFixLosses}
                className="action-primary !min-h-[48px] !min-w-[76px] !px-4 !rounded-2xl !text-[13px]"
              >
                <span>Fix {needsFix ? lossCount : thinCount}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <span className="status-chip" aria-hidden="true">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                <span>Protected</span>
              </span>
            )}
          </div>
        </div>

        {/* Health meter: only when action is needed. When 100% healthy the
            text already says so — no sticky bar hogging the screen. */}
        {needsAttention && (
          <div className="mt-2.5 flex items-center gap-2" aria-hidden="true">
            <div className="h-1.5 flex-1 rounded-full bg-white/[0.08] overflow-hidden flex">
              <div className="h-full bg-gold-400/90 transition-all" style={{ width: `${healthyPct}%` }} />
              <div className="h-full bg-gold-400/90" style={{ width: `${Math.round((thinCount / total) * 100)}%` }} />
              <div className="h-full bg-gold-500/90" style={{ width: `${Math.round((lossCount / total) * 100)}%` }} />
            </div>
            <span className="text-[10px] font-bold text-slate-300 tabular-nums shrink-0">{healthyPct}% safe</span>
          </div>
        )}
      </div>
    </div>
  );
}
