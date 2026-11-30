import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordInput({
  id,
  label = 'Kata Sandi',
  name = 'password',
  value,
  onChange,
  placeholder = 'Masukkan kata sandi',
  error = '',
  autoComplete = 'current-password',
  required = false,
  disabled = false,
  focusRingClass = 'focus:border-primary-super-admin focus:ring-info-border/50',
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-super-admin">
          <Lock className="w-4 h-4" />
        </div>
        <input
          id={id || name}
          type={show ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-label={label}
          className={`min-h-12 w-full pl-10 pr-12 py-3 text-sm text-ink-super-admin bg-surface-muted-super-admin border rounded-xl placeholder:text-muted-super-admin outline-none focus:bg-surface-super-admin focus:ring-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? 'border-error focus:ring-error-border/50'
              : `border-[#818D9A] ${focusRingClass}`
          }`}
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          aria-label={show ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
          aria-controls={id || name}
          className="absolute inset-y-0 right-0 my-auto mr-1 inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-super-admin hover:bg-surface-accent-super-admin hover:text-ink-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin disabled:cursor-not-allowed"
          disabled={disabled}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && <p className="text-[11px] font-medium text-error-foreground">{error}</p>}
    </div>
  );
}
