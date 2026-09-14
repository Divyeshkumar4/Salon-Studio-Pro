import React from 'react';

export default function SalonLogo({ size = 48, className = '', showText = false }) {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div
        style={{ width: size, height: size }}
        className="relative shrink-0 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-slate-900 p-2 border border-indigo-400/30 shadow-lg shadow-indigo-950/50 flex items-center justify-center group overflow-hidden sheen-sweep transition-transform duration-300 group-hover:scale-[1.04] hover:scale-[1.04]"
      >
        {/* Subtle professional sheen */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />

        {/* Authentic Salon Filigree SVG Emblem */}
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full text-white relative z-10"
          fill="none"
          stroke="currentColor"
        >
          {/* Outer Ornamental Ring */}
          <circle cx="50" cy="50" r="46" strokeWidth="1.2" strokeDasharray="3 2" className="text-indigo-200/60" />
          <circle cx="50" cy="50" r="41" strokeWidth="1.5" className="text-white" />
          <circle cx="50" cy="50" r="37" strokeWidth="0.8" strokeDasharray="2 1.5" className="text-indigo-200/70" />

          {/* Decorative Corner Filigree Petals */}
          <path
            d="M50 4 C52 14, 60 18, 50 25 C40 18, 48 14, 50 4 Z"
            fill="currentColor"
            className="text-indigo-100"
          />
          <path
            d="M50 96 C52 86, 60 82, 50 75 C40 82, 48 86, 50 96 Z"
            fill="currentColor"
            className="text-indigo-100"
          />
          <path
            d="M4 50 C14 52, 18 60, 25 50 C18 40, 14 48, 4 50 Z"
            fill="currentColor"
            className="text-indigo-100"
          />
          <path
            d="M96 50 C86 52, 82 60, 75 50 C82 40, 86 48, 96 50 Z"
            fill="currentColor"
            className="text-indigo-100"
          />

          {/* Crossed Scissors & Comb Silhouette in Center */}
          <g strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
            {/* Scissor Left Blade */}
            <path d="M32 68 L68 32 M32 68 C30 72 35 76 39 73 C42 70 38 65 34 67" stroke="currentColor" fill="none" />
            {/* Scissor Right Blade */}
            <path d="M68 68 L32 32 M68 68 C70 72 65 76 61 73 C58 70 62 65 66 67" stroke="currentColor" fill="none" />
            {/* Center Pivot Gem */}
            <circle cx="50" cy="50" r="3.5" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.2" />
          </g>

          {/* Sparkle Stars */}
          <path d="M50 29 L51.5 33 L55 34.5 L51.5 36 L50 40 L48.5 36 L45 34.5 L48.5 33 Z" fill="#ffffff" />
        </svg>
      </div>

      {showText && (
        <div>
          <div className="flex items-center gap-2">
            <span className="font-brand font-bold text-lg sm:text-xl tracking-[0.14em] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-100 to-amber-300 animate-gradient-text">
              SHIV UNISEX SALON
            </span>
          </div>
          <p className="text-[11px] text-amber-400/90 font-medium tracking-wide">
            Paresh Sharma • Master Stylist & Director
          </p>
        </div>
      )}
    </div>
  );
}
