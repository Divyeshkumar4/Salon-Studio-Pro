import React from 'react';
import { AlertOctagon, CheckCircle2, Zap, ArrowRight } from 'lucide-react';

/**
 * MobileSalonDock — phones-only (<768px via `md:hidden` at call site).
 * Chair-side priorities for Shiv Unisex Salon staff holding the phone
 * in one hand while the client waits:
 *  1. Loss / thin status in plain English (zero jargon — Simple Mode safe)
 *  2. One-tap "Fix losses" (same handler as desktop, shared state)
 *  3. One-tap "Quote" (opens the 10-second estimator)
 *
 * Desktop is untouched: this component is never rendered on md+ screens.
 */
export default function MobileSalonDock({
  lossCount = 0,
  thinCount = 0,
  healthyCount = 0,
  onFixLosses,
  onOpenQuote,
  isEstimatorOpen = false,
}) {
  const needsFix = lossCount > 0;
  const needsPolish = !needsFix && thinCount > 0;

  return (
    <div className="md:hidden sticky top-[calc(56px+53px+env(safe-area-inset-top,0px))] z-20 -mx-3 px-3 pt-2 pb-2 bg-gradient-to-b from-[#060b16] via-[#060b16]/95 to-transparent no-print">
      <div
        className={`rounded-2xl border p-3 flex items-center gap-3 shadow-lg backdrop-blur-xl ${
          needsFix
            ? 'bg-rose-950/70 border-rose-500/40 shadow-rose-950/40'
            : needsPolish
              ? 'bg-amber-950/50 border-amber-500/30 shadow-amber-950/30'
              : 'bg-emerald-950/40 border-emerald-500/25 shadow-emerald-950/30'
        }`}
      >
        {/* Status icon */}
        <div
          className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
            needsFix
              ? 'bg-rose-500/20 text-rose-200 border-rose-500/40'
              : needsPolish
                ? 'bg-amber-500/15 text-amber-200 border-amber-500/30'
                : 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30'
          }`}
        >
          {needsFix || needsPolish ? (
            <AlertOctagon className="w-5 h-5" />
          ) : (
            <CheckCircle2 className="w-5 h-5" />
          )}
        </div>

        {/* Status copy — plain English, Simple-Mode safe */}
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-white leading-tight truncate">
            {needsFix
              ? `${lossCount} losing money — fix now`
              : needsPolish
                ? `${thinCount} thin profit — polish`
                : 'All prices healthy'}
          </p>
          <p className="text-[11px] text-slate-300 leading-tight mt-0.5 truncate">
            {needsFix
              ? 'You pay out-of-pocket on these'
              : needsPolish
                ? 'Covers cost, profit too small'
                : `${healthyCount} services protect profit`}
          </p>
        </div>

        {/* One-thumb actions */}
        {needsFix ? (
          <button
            type="button"
            onClick={onFixLosses}
            className="shrink-0 min-h-[48px] px-4 rounded-2xl bg-rose-500 hover:bg-rose-400 active:bg-rose-400 text-white text-[13px] font-black flex items-center gap-1.5 shadow-md shadow-rose-950/50 active:scale-95 transition"
          >
            <span>Fix {lossCount}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenQuote}
            className={`shrink-0 min-h-[48px] px-4 rounded-2xl text-[13px] font-black flex items-center gap-1.5 active:scale-95 transition border ${
              isEstimatorOpen
                ? 'bg-amber-400 text-slate-950 border-amber-300'
                : 'bg-amber-500/15 text-amber-200 border-amber-500/40'
            }`}
            aria-expanded={isEstimatorOpen}
          >
            <Zap className="w-4 h-4" />
            <span>Quote</span>
          </button>
        )}
      </div>
    </div>
  );
}
