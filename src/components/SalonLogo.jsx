import React from 'react';

export default function SalonLogo({ size = 40, className = '', showText = false, salonName = 'Salon Studio Pro', subtitle }) {
  return (
    <div className={`inline-flex items-center gap-2.5 min-w-0 ${className}`.trim()}>
      <div
        style={{ width: size, height: size }}
        className="studio-mark shrink-0 rounded-lg p-1 flex items-center justify-center"
      >
        <svg
          viewBox="0 0 32 32"
          className="w-full h-full"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 20 25 5c1 3-1 6-4 9l-4 3M21 20 7 5c-1 3 1 6 4 9l4 3" strokeWidth="1.65" />
          <circle cx="8.5" cy="23" r="3.75" />
          <circle cx="23" cy="23" r="3.75" />
          <circle cx="16" cy="14.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      </div>

      {showText && (
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[var(--text-primary)] tracking-[-0.01em] truncate">
            {salonName}
          </div>
          {subtitle && (
            <p className="text-xs text-[var(--text-secondary)] truncate">{subtitle}</p>
          )}
        </div>
      )}
    </div>
  );
}
