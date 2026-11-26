import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  Sparkles,
} from 'lucide-react';

const STATUS_MAP = {
  healthy: {
    Icon: CheckCircle2,
    classes:
      'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-line)]',
  },
  success: {
    Icon: CheckCircle2,
    classes:
      'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-line)]',
  },
  warning: {
    Icon: AlertTriangle,
    classes:
      'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning-line)]',
  },
  loss: {
    Icon: AlertCircle,
    classes:
      'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger-line)]',
  },
  danger: {
    Icon: AlertCircle,
    classes:
      'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger-line)]',
  },
  brand: {
    Icon: Info,
    classes:
      'bg-[var(--brand-soft)] text-[var(--brand-text)] border-[var(--brand-line)]',
  },
  ai: {
    Icon: Sparkles,
    classes:
      'bg-[var(--brand-soft)] text-[var(--brand-text)] border-[var(--brand-line)]',
  },
  info: {
    Icon: Info,
    classes:
      'bg-[var(--info-soft)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  },
};

export default function StatusBadge({
  tone = 'info',
  label,
  children,
  icon: CustomIcon,
  className = '',
}) {
  const spec = STATUS_MAP[tone] || STATUS_MAP.info;
  const IconComp = CustomIcon || spec.Icon;
  const text = children ?? label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium leading-none whitespace-nowrap ${spec.classes} ${className}`.trim()}
    >
      <IconComp className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}
