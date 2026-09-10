import React from 'react';
import { X, Sparkles, HeartHandshake, CheckCircle2, ArrowRight, ShieldCheck, DollarSign, Clock } from 'lucide-react';

export default function HowItWorksModal({ isOpen, onClose, currency = '₹' }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-[#0D1424] border border-white/[0.08] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-rose-950/40 via-[#0B101D] to-amber-950/30 border-b border-white/[0.06] flex items-start justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-rose-600 via-rose-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-rose-950/60 ring-2 ring-rose-500/20 shrink-0">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-white">How Salon Pricing Works</h3>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
                Simple 4-step explanation for everyone (no accounting degree needed!)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] transition min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 flex-1 overflow-y-auto touch-scroll">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Most salon owners set prices by guessing or copying the salon next door. But if your rent or staff salaries are different, copying competitors can cause you to <strong>lose money on every client without knowing it</strong>. Here is the simple 4-step recipe this software uses:
          </p>

          {/* 4 Steps */}
          <div className="space-y-4">
            {/* Step 1 */}
            <div className="bg-slate-950 p-3.5 sm:p-4 rounded-2xl border border-slate-800/80 flex items-start gap-3 sm:gap-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center font-bold text-sm sm:text-base shrink-0">
                1
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <span>🧴 Product & Chemical Cost (What you actually use)</span>
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Every time a client gets a service, you use a specific amount of shampoo, hair color tube, bleach, or wax. We calculate the exact cost of those grams or milliliters (plus a tiny bit for bowl residue and gloves).
                </p>
                <div className="text-[11px] text-rose-300 font-mono pt-1">
                  Example: 15ml Shampoo + 2ml Serum + Gloves = {currency}32
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-950 p-3.5 sm:p-4 rounded-2xl border border-slate-800/80 flex items-start gap-3 sm:gap-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-sm sm:text-base shrink-0">
                2
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <span>✂️ Hairdresser Time (Paying your staff)</span>
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Your stylists are paid monthly salaries. If a stylist spends 35 minutes cutting hair, that service must pay for those 35 minutes of their salary.
                </p>
                <div className="text-[11px] text-amber-300 font-mono pt-1">
                  Example: 35 minutes × {currency}2.99 per minute = {currency}105
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-950 p-3.5 sm:p-4 rounded-2xl border border-slate-800/80 flex items-start gap-3 sm:gap-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-bold text-sm sm:text-base shrink-0">
                3
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <span>💡 Shop Rent & AC Electricity (The Chair Cost)</span>
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Your salon rent, heavy air conditioning, geysers, Wi-Fi, laundry, and helpers cost money every minute your doors are open. We divide your monthly bills so each service pays its fair share.
                </p>
                <div className="text-[11px] text-sky-300 font-mono pt-1">
                  Example: 35 minutes on the chair × {currency}1.78 per minute = {currency}62
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-slate-950 p-3.5 sm:p-4 rounded-2xl border border-emerald-500/30 flex items-start gap-3 sm:gap-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm sm:text-base shrink-0">
                4
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-emerald-400 flex items-center gap-2">
                  <span>💰 Your Profit Margin (What you take home!)</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Add Step 1 + Step 2 + Step 3 = <strong>{currency}199</strong> (Minimum break-even cost). If you charge less than {currency}199, you are paying out of your own pocket! We add your desired profit margin (e.g. 35% – 40%) so you walk away with real cash in hand.
                </p>
                <div className="text-[11px] text-emerald-300 font-mono pt-1">
                  Result: Charge {currency}400 to {currency}500 → You keep {currency}200 to {currency}250 pure profit!
                </div>
              </div>
            </div>
          </div>

          {/* Color Badges Legend */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2.5">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              How to Read the Color Badges in the App:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-600/40 text-emerald-300 flex items-center gap-2">
                <span className="text-base">🟢</span>
                <div>
                  <strong className="block text-emerald-400">Good Profit</strong>
                  <span className="text-[10px] text-slate-400">Safe, healthy margin</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-600/40 text-amber-300 flex items-center gap-2">
                <span className="text-base">🟡</span>
                <div>
                  <strong className="block text-amber-400">Thin Profit</strong>
                  <span className="text-[10px] text-slate-400">Very little left over</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-600/40 text-rose-300 flex items-center gap-2">
                <span className="text-base">🔴</span>
                <div>
                  <strong className="block text-rose-400">Losing Money!</strong>
                  <span className="text-[10px] text-slate-400">Price is below salon cost</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-rose-950/50 transition min-h-[44px] flex items-center justify-center"
          >
            Got it, Let's Start!
          </button>
        </div>
      </div>
    </div>
  );
}
