import React from 'react';

const VARIANTS = {
  primary: 'action-primary',
  secondary: 'action-secondary',
  ghost: 'action-ghost',
  danger:
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg border cursor-pointer transition-colors duration-150 bg-[var(--danger)] text-[var(--text-on-brand)] border-[var(--danger-line)] hover:opacity-95 active:scale-[0.98]',
  'danger-soft':
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg border cursor-pointer transition-colors duration-150 bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger-line)] hover:bg-[var(--danger)] hover:text-[var(--text-on-brand)] active:scale-[0.98]',
};

const SIZES = {
  sm: 'min-h-[36px] px-3 text-xs',
  md: 'min-h-[44px] px-4 text-[13px]',
  lg: 'min-h-[44px] px-5 text-sm',
  icon: 'min-h-[44px] min-w-[44px] p-0',
};

export default function Button({
  variant = 'secondary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  children,
  ...props
}) {
  const vClass = VARIANTS[variant] || VARIANTS.secondary;
  const sClass = SIZES[size] || SIZES.md;

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${vClass} ${sClass} sm:whitespace-nowrap shrink-0 text-center focus-ring disabled:opacity-55 disabled:cursor-not-allowed ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
