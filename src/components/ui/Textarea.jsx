import React from 'react';

const VARIANT_STYLES = {
  default: 'border-border-super-admin bg-surface-super-admin text-ink-super-admin placeholder:text-muted-super-admin focus:ring-primary-super-admin',
  portal: 'border-[#818D9A] bg-white text-landing-ink placeholder:text-landing-muted focus:ring-primary-portal-santri focus-visible:outline-primary-portal-santri',
  admin: 'border-[#818D9A] bg-white text-ink-super-admin placeholder:text-muted-super-admin focus:ring-primary-admin-institusi focus-visible:outline-primary-admin-institusi',
};

export default function Textarea({
  id,
  label,
  name,
  rows = 3,
  placeholder,
  value,
  onChange,
  error,
  help,
  required = false,
  size = 'lg',
  variant = 'default',
  className = '',
  wrapperClassName = '',
  labelClassName = '',
  ...props
}) {
  const generatedId = React.useId();
  const textareaId = id || name || generatedId;
  const helpId = `${textareaId}-help`;
  const errorId = `${textareaId}-error`;
  const describedBy = [help ? helpId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;
  const isLarge = size === 'lg' || variant !== 'default';

  return (
    <div className={`flex w-full min-w-0 flex-col gap-1.5 text-left ${wrapperClassName}`.trim()}>
      {label && (
        <label
          htmlFor={textareaId}
          className={`${isLarge ? 'text-sm' : 'text-xs'} font-semibold text-ink-super-admin ${labelClassName}`.trim()}
        >
          {label} {required && <span aria-hidden="true" className="text-error-foreground">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        name={name}
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-lg border px-3 py-2 leading-relaxed transition-colors focus:outline-none focus:ring-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin disabled:cursor-not-allowed disabled:bg-surface-muted-super-admin disabled:opacity-60 ${
          isLarge ? 'text-sm' : 'text-xs'
        } ${
          error
            ? 'border-error focus:ring-error'
            : VARIANT_STYLES[variant] || VARIANT_STYLES.default
        } ${className}`.trim()}
        {...props}
      />
      {help && (
        <p id={helpId} className="text-xs leading-5 text-muted-super-admin">
          {help}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className={`${isLarge ? 'text-xs font-medium' : 'text-[10px] font-semibold'} text-error-foreground`}>
          {error}
        </p>
      )}
    </div>
  );
}
