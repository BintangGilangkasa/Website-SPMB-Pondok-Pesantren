import React from 'react';

const VARIANTS = {
  primary: 'bg-primary-super-admin hover:bg-primary-hover-super-admin text-on-emphasis-super-admin shadow-xs disabled:bg-disabled-super-admin',
  secondary: 'bg-surface-super-admin hover:bg-surface-accent-super-admin text-ink-super-admin border border-border-super-admin',
  outline: 'border border-border-super-admin text-ink-super-admin hover:bg-surface-accent-super-admin',
  'outline-primary': 'border border-primary-portal-santri text-primary-portal-santri bg-transparent hover:bg-surface-accent-super-admin',
  'outline-warning': 'border border-warning-border text-warning-foreground bg-transparent hover:bg-warning-surface',
  'outline-danger': 'border border-error-border text-error-foreground bg-transparent hover:bg-error-surface',
  danger: 'bg-error-foreground hover:bg-error-strong-super-admin text-on-emphasis-super-admin',
  success: 'bg-success-foreground hover:bg-success-foreground/90 text-on-emphasis-super-admin',
  ghost: 'text-muted-super-admin hover:bg-surface-accent-super-admin',
};

const SIZES = {
  sm: 'px-2.5 py-1.5 text-[11px]',
  md: 'min-h-10 px-3.5 py-2 text-xs',
  lg: 'min-h-11 px-4 py-2 text-sm',
  icon: 'min-h-11 min-w-11 p-0',
};

export default function Button({
  as: Component = 'button',
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  onClick,
  type = 'button',
  className = '',
  ...props
}) {
  const baseStyle = 'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin disabled:cursor-not-allowed disabled:opacity-50';
  const variantClass = VARIANTS[variant] || VARIANTS.primary;
  const sizeClass = SIZES[size] || SIZES.md;

  const elementProps = {
    onClick,
    className: `${baseStyle} ${variantClass} ${sizeClass} ${className}`.trim(),
    ...props,
  };

  if (Component === 'button') {
    elementProps.type = type;
    elementProps.disabled = disabled || isLoading;
  }

  return (
    <Component {...elementProps}>
      {isLoading ? (
        <>
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-surface-super-admin border-t-transparent" />
          <span>Memproses...</span>
        </>
      ) : (
        children
      )}
    </Component>
  );
}
