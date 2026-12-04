import React from 'react';

const SIZE_STYLES = {
  md: 'min-h-11 px-3 py-2 text-xs rounded-lg',
  lg: 'min-h-11 px-3 py-2 text-sm rounded-lg',
};

const VARIANT_STYLES = {
  default: 'border-border-super-admin bg-surface-super-admin text-ink-super-admin placeholder:text-muted-super-admin focus:ring-primary-super-admin',
  portal: 'border-[#818D9A] bg-white text-landing-ink placeholder:text-landing-muted focus:ring-primary-portal-santri focus-visible:outline-primary-portal-santri',
  admin: 'border-[#818D9A] bg-white text-ink-super-admin placeholder:text-muted-super-admin focus:ring-primary-admin-institusi focus-visible:outline-primary-admin-institusi',
};

export default function Input({
  id,
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  help,
  required = false,
  leftIcon: LeftIcon,
  size = 'md',
  variant = 'default',
  className = '',
  wrapperClassName = '',
  labelClassName = '',
  ...props
}) {
  const generatedId = React.useId();
  const inputId = id || name || generatedId;
  const helpId = `${inputId}-help`;
  const errorId = `${inputId}-error`;
  const describedBy = [help ? helpId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;
  const isLarge = size === 'lg' || variant !== 'default';

  const inputElement = (
    <input
      id={inputId}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={describedBy}
      className={`w-full border transition-colors focus:outline-none focus:ring-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin disabled:cursor-not-allowed disabled:bg-surface-muted-super-admin disabled:opacity-60 ${
        SIZE_STYLES[size] || SIZE_STYLES.md
      } ${
        error
          ? 'border-error focus:ring-error'
          : VARIANT_STYLES[variant] || VARIANT_STYLES.default
      } ${LeftIcon ? 'pl-9' : ''} ${className}`.trim()}
      {...props}
    />
  );

  return (
    <div className={`flex w-full min-w-0 flex-col gap-1.5 text-left ${wrapperClassName}`.trim()}>
      {label && (
        <label
          htmlFor={inputId}
          className={`${isLarge ? 'text-sm' : 'text-xs'} font-semibold text-ink-super-admin ${labelClassName}`.trim()}
        >
          {label} {required && <span aria-hidden="true" className="text-error-foreground">*</span>}
        </label>
      )}
      {LeftIcon ? (
        <div className="relative">
          <LeftIcon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-super-admin"
            aria-hidden="true"
          />
          {inputElement}
        </div>
      ) : (
        inputElement
      )}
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
