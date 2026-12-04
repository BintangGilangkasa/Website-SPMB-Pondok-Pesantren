import React from 'react';

const VARIANT_STYLES = {
  default: 'w-full rounded-lg border border-border-super-admin bg-surface-super-admin px-3 py-2 text-xs text-ink-super-admin focus:outline-none focus:ring-1 focus:ring-primary-super-admin',
  admin: 'min-h-11 w-full rounded-lg border border-[#818D9A] bg-white px-3 py-2 text-sm text-ink-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-admin-institusi disabled:cursor-not-allowed disabled:bg-surface-muted-super-admin',
  portal: 'min-h-11 w-full rounded-lg border border-[#818D9A] bg-white px-3 py-2 text-sm text-landing-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri disabled:cursor-not-allowed disabled:bg-landing-paper',
  unstyled: '',
};

export default function Select({
  id,
  name,
  label,
  value,
  onChange,
  options,
  children,
  error,
  help,
  required = false,
  leftIcon: LeftIcon,
  variant = 'default',
  className = '',
  wrapperClassName = '',
  labelClassName = '',
  ...props
}) {
  const generatedId = React.useId();
  const selectId = id || name || generatedId;
  const helpId = `${selectId}-help`;
  const errorId = `${selectId}-error`;
  const describedBy = [help ? helpId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;

  const styleClassName = VARIANT_STYLES[variant] ?? VARIANT_STYLES.default;
  const optionElements = children ?? options?.map((option) => {
    const item = typeof option === 'string' ? { value: option, label: option } : option;
    return (
      <option key={item.value} value={item.value} disabled={item.disabled}>
        {item.label}
      </option>
    );
  });

  const selectElement = (
    <select
      id={selectId}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={describedBy}
      className={`${styleClassName} ${error ? 'border-error' : ''} ${LeftIcon ? 'pl-9' : ''} ${className}`.trim()}
      {...props}
    >
      {optionElements}
    </select>
  );

  if (!label && !error && !help && !wrapperClassName && !LeftIcon) {
    return selectElement;
  }

  return (
    <div className={`min-w-0 space-y-1.5 text-left ${wrapperClassName}`.trim()}>
      {label && (
        <label
          htmlFor={selectId}
          className={`flex items-center gap-1.5 ${variant === 'portal' ? 'text-sm' : 'text-xs'} font-semibold text-ink-super-admin ${labelClassName}`.trim()}
        >
          {LeftIcon && <LeftIcon className="h-3.5 w-3.5 text-muted-super-admin" aria-hidden="true" />}
          <span>{label}{required && <span aria-hidden="true" className="text-error-foreground"> *</span>}</span>
        </label>
      )}
      {selectElement}
      {help && (
        <p id={helpId} className="text-xs leading-5 text-muted-super-admin">
          {help}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-error-foreground">
          {error}
        </p>
      )}
    </div>
  );
}
