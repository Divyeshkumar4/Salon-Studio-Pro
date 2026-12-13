import React, { useId } from 'react';

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  className = '',
  children,
}) {
  const autoId = useId();
  const fieldId = htmlFor || autoId;

  return (
    <div className={`studio-field space-y-1.5 min-w-0 ${className}`.trim()}>
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-xs font-medium text-[var(--text-secondary)] leading-snug"
        >
          <span>{label}</span>
          {required && (
            <span className="text-[var(--danger)] ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {typeof children === 'function' ? children(fieldId) : children}
      {error ? (
        <p id={`${fieldId}-help`} className="text-xs text-[var(--danger)] leading-snug" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-help`} className="text-xs text-[var(--text-muted)] leading-snug">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextInput({
  label,
  hint,
  error,
  prefix,
  suffix,
  required = false,
  className = '',
  inputClassName = '',
  id,
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;

  const core = (
    <div className="relative flex items-center min-w-0">
      {prefix && (
        <span className="pointer-events-none absolute left-3 text-xs font-medium text-[var(--text-muted)] select-none">
          {prefix}
        </span>
      )}
      <input
        id={fieldId}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error || hint ? `${fieldId}-help` : undefined}
        className={`w-full min-h-[44px] py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] rounded-lg placeholder:text-[var(--text-muted)] focus-ring ${
          prefix ? 'pl-8' : 'px-3'
        } ${suffix ? 'pr-10' : prefix ? 'pr-3' : ''} ${inputClassName}`.trim()}
        {...props}
      />
      {suffix && (
        <span className="pointer-events-none absolute right-3 text-xs font-medium text-[var(--text-muted)] select-none">
          {suffix}
        </span>
      )}
    </div>
  );

  if (!label && !hint && !error) return core;

  return (
    <Field
      label={label}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      required={required}
      className={className}
    >
      {core}
    </Field>
  );
}

export function SelectInput({
  label,
  hint,
  error,
  required = false,
  className = '',
  selectClassName = '',
  id,
  children,
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;

  const core = (
    <select
      id={fieldId}
      required={required}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error || hint ? `${fieldId}-help` : undefined}
      className={`w-full min-h-[44px] px-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] rounded-lg focus-ring ${selectClassName}`.trim()}
      {...props}
    >
      {children}
    </select>
  );

  if (!label && !hint && !error) return core;

  return (
    <Field
      label={label}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      required={required}
      className={className}
    >
      {core}
    </Field>
  );
}
