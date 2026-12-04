import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordInput({
  id,
  label = 'Kata Sandi',
  showLabel = false,
  labelAction,
  name = 'password',
  value,
  onChange,
  placeholder = 'Masukkan kata sandi',
  error = '',
  help = '',
  autoComplete = 'current-password',
  required = false,
  disabled = false,
  showIcon = true,
  focusRingClass = 'focus:border-primary-super-admin focus:ring-info-border/50',
  className = '',
  wrapperClassName = '',
  labelClassName = '',
}) {
  const [show, setShow] = useState(false);
  const generatedId = React.useId();
  const inputId = id || name || generatedId;
  const helpId = `${inputId}-help`;
  const errorId = `${inputId}-error`;
  const describedBy = [help ? helpId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`space-y-1.5 text-left ${wrapperClassName}`.trim()}>
      {showLabel && label && (
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={inputId} className={`text-sm font-semibold text-ink-super-admin ${labelClassName}`.trim()}>
            {label}
          </label>
          {labelAction}
        </div>
      )}
      <div className="relative">
        {showIcon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-super-admin">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </div>
        )}
        <input
          id={inputId}
          type={show ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          aria-label={!showLabel ? label : undefined}
          className={`min-h-11 w-full rounded-xl border bg-surface-muted-super-admin py-2.5 pr-12 text-sm text-ink-super-admin outline-none transition-colors placeholder:text-muted-super-admin focus:bg-surface-super-admin focus:ring-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin disabled:cursor-not-allowed disabled:opacity-60 ${
            showIcon ? 'pl-10' : 'px-3'
          } ${
            error
              ? 'border-error focus:ring-error-border/50'
              : `border-[#818D9A] ${focusRingClass}`
          } ${className}`.trim()}
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          aria-label={show ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
          aria-pressed={show}
          aria-controls={inputId}
          className="absolute inset-y-0 right-0 my-auto mr-1 inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-super-admin hover:bg-surface-accent-super-admin hover:text-ink-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin disabled:cursor-not-allowed"
          disabled={disabled}
        >
          {show ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      {help && <p id={helpId} className="text-xs leading-5 text-muted-super-admin">{help}</p>}
      {error && <p id={errorId} role="alert" className="text-xs font-medium text-error-foreground">{error}</p>}
    </div>
  );
}
