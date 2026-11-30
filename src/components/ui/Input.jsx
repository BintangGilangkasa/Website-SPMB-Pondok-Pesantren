import React from 'react';

export default function Input({
  id,
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required = false,
  className = '',
  ...props
}) {
  return (
    <div className="flex w-full flex-col gap-1 text-left">
      {label && (
        <label htmlFor={id || name} className="text-xs font-semibold text-ink-super-admin">
          {label} {required && <span className="text-error-foreground">*</span>}
        </label>
      )}
      <input
        id={id || name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        className={`min-h-11 w-full border px-3 py-2 text-xs bg-surface-super-admin rounded-lg placeholder:text-muted-super-admin focus:outline-none focus:ring-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin transition-colors ${
          error
            ? 'border-error focus:ring-error'
            : 'border-border-super-admin focus:ring-primary-super-admin text-ink-super-admin'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-[10px] font-semibold text-error-foreground">{error}</span>}
    </div>
  );
}
