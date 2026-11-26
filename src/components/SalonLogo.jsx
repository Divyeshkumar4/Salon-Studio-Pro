import React from 'react';

export default function SalonLogo({ size = 40, className = '', showText = false, salonName = 'Salon Studio Pro', subtitle }) {
  return (
    <div className={`inline-flex items-center gap-2.5 min-w-0 ${className}`.trim()}>
      <div
        style={{ width: size, height: size }}
        className="shrink-0 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-strong)] p-1.5 flex items-center justify-center text-[var(--text-primary)]"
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
          <path d="M9 23L23 9" />
          <path d="M23 23L9 9" />
          <circle cx="9.5" cy="22.5" r="2.5" />
          <circle cx="22.5" cy="22.5" r="2.5" />
          <circle cx="16" cy="16" r="2" fill="var(--brand)" stroke="none" />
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
