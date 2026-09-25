import React, { useEffect } from 'react';
import { X, Sparkles, HeartHandshake, CheckCircle2, ArrowRight, ShieldCheck, DollarSign, Clock } from 'lucide-react';

export default function HowItWorksModal({ isOpen, onClose, currency = '₹' }) {
  if (!isOpen) return null;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="How pricing works"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#11131c] border border-white/[0.08] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-[#11131c] border-b border-white/[0.06] flex items-start justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-gold-400 shrink-0">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-gold-400" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-white">How Salon Unit Economics Work</h3>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                A 4-pillar guide to precision TDABC costing and sustainable salon profitability.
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

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 flex-1 overflow-y-auto touch-scroll">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Setting menu prices by copying competitor salons down the street is the #1 reason busy salons run out of cash. Rents, team salaries, and power bills differ drastically. Salon Studio Pro calculates exact, bulletproof prices using 4 fundamental pillars:
          </p>

          {/* 4 Steps */}
          <div className="space-y-3.5">
            {/* Step 1 */}
            <div className="bg-[#0e1017] p-4 rounded-2xl border border-white/[0.06] flex items-start gap-3.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center justify-center font-bold text-sm sm:text-base shrink-0">
                1
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <span>🧴 Chemical Products &amp; Disposables</span>
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Every service consumes measured chemical recipes — shampoo, hair color tubes, developer, spa creams, and single-use disposables (foils, collars, gloves). We calculate exact costs down to the gram or milliliter, including buffer allowances for brush residue.
                </p>
                <div className="text-[11px] text-rose-300 font-mono pt-1">
                  Example (Hair Cut &amp; Wash): 15ml Shampoo + 2ml Styling Serum + Disposables = {currency}32
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-[#0e1017] p-4 rounded-2xl border border-white/[0.06] flex items-start gap-3.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-sm sm:text-base shrink-0">
                2
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <span>✂️ Stylist Hands-On Labor</span>
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Stylist payroll is converted into a billable minute rate calibrated for realistic chair efficiency (75%). When a stylist spends 35 minutes cutting hair, that booking directly funds those exact 35 minutes of professional craft.
                </p>
                <div className="text-[11px] text-amber-300 font-mono pt-1">
                  Example (35 Active Minutes): 35 mins × {currency}2.99/min labor rate = {currency}105
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-[#0e1017] p-4 rounded-2xl border border-white/[0.06] flex items-start gap-3.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gold-500/12 text-gold-300 border border-gold-500/25 flex items-center justify-center font-bold text-sm sm:text-base shrink-0">
                3
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <span>💡 Facility &amp; Chair Overhead</span>
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Premises rent, air conditioning, power, water heating, software, and cleaning run continuously. Your total monthly fixed bills are distributed across productive chair minutes so every service carries its honest share.
                </p>
                <div className="text-[11px] text-gold-200 font-mono pt-1">
                  Example (35 Chair Minutes): 35 mins × {currency}1.78/min overhead rate = {currency}62
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-[#0e1017] p-4 rounded-2xl border border-emerald-500/25 flex items-start gap-3.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm sm:text-base shrink-0">
                4
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-emerald-400 flex items-center gap-2">
                  <span>💰 Retained Target Net Margin</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Pillars 1 + 2 + 3 form your baseline break-even cost (e.g. <strong>{currency}199</strong>). Charging below this means paying clients to visit. Dividing by your target margin (e.g. 35%) ensures that after products, labor, rent, and commissions, you retain real cash in the bank.
                </p>
                <div className="text-[11px] text-emerald-300 font-mono pt-1">
                  Example: Recommend {currency}400 → Base cost {currency}199 + Stylist commission {currency}40 → {currency}161 net profit kept!
                </div>
              </div>
            </div>
          </div>

          {/* Color Badges Legend */}
          <div className="bg-[#0e1017] p-4 sm:p-5 rounded-2xl border border-white/[0.08] space-y-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              Health Status Indicators Across the Application:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-3">
                <span className="text-lg">🟢</span>
                <div>
                  <strong className="block text-emerald-400 font-bold">Healthy Margin</strong>
                  <span className="text-[10px] text-slate-400">Target profit achieved (30%+)</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center gap-3">
                <span className="text-lg">🟡</span>
                <div>
                  <strong className="block text-amber-400 font-bold">Narrow Margin</strong>
                  <span className="text-[10px] text-slate-400">Profitable but vulnerable to discounts</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-3">
                <span className="text-lg">🔴</span>
                <div>
                  <strong className="block text-rose-400 font-bold">Below Cost</strong>
                  <span className="text-[10px] text-slate-400">Price fails to cover delivery costs</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-[#0e1017] border-t border-white/[0.06] flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-black/50 transition min-h-[44px] flex items-center justify-center cursor-pointer"
          >
            Understand &amp; Return to Salon
          </button>
        </div>
      </div>
    </div>
  );
}
