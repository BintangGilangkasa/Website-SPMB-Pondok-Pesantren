import React from 'react';
import { Search } from 'lucide-react';

const VARIANT_STYLES = {
  default: 'min-h-10 rounded-xl border-border-super-admin bg-surface-super-admin text-xs text-ink-super-admin placeholder:text-muted-super-admin focus:ring-1 focus:ring-primary-super-admin',
  admin: 'min-h-11 rounded-lg border-[#818D9A] bg-white text-sm text-ink-super-admin placeholder:text-muted-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-admin-institusi',
  portal: 'min-h-11 rounded-lg border-[#818D9A] bg-white text-sm text-landing-ink placeholder:text-landing-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri',
};

export default function SearchInput({
  id,
  label,
  name,
  value,
  onChange,
  placeholder = 'Cari data...',
  srOnlyLabel = false,
  type = 'search',
  variant = 'default',
  className = '',
  wrapperClassName = '',
  labelClassName = '',
  ...props
}) {
  const generatedId = React.useId();
  const inputId = id || name || generatedId;

  return (
    <div className={`w-full space-y-1.5 text-left ${wrapperClassName}`.trim()}>
      {label && (
        <label
          htmlFor={inputId}
          className={`block text-xs font-semibold text-ink-super-admin ${labelClassName}`.trim()
          }
        >
          {label}
        </label>
      )}
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-super-admin">
          <Search className="h-4 w-4" aria-hidden="true" />
        </span>
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full border py-2 pl-10 pr-3.5 transition-colors focus:outline-none ${
            VARIANT_STYLES[variant] || VARIANT_STYLES.default
          } ${className}`.trim()}
          {...props}
        />
      </div>
    </div>
  );
}
