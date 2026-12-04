import React from 'react';
import Button from './Button';

export default function PageHeader({
  code,
  role = 'SUPER ADMIN TKI',
  variant = 'super-admin',
  eyebrow = 'PORTAL WALI',
  title,
  description,
  actionText,
  onActionClick,
  action,
  actions,
  bordered = false,
  className = '',
  children,
}) {
  const isPortal = variant === 'portal';
  const isModule = variant === 'module';
  const rightSlot = action || actions;

  if (isPortal) {
    return (
      <header className={`flex flex-col gap-4 border-b border-landing-border pb-5 sm:flex-row sm:items-end sm:justify-between ${className}`.trim()}>
        <div className="min-w-0">
          {eyebrow && <p className="text-xs font-semibold text-landing-brand">{eyebrow}</p>}
          <h1 className="mt-1 text-2xl font-bold leading-tight text-landing-ink sm:text-3xl">
            {title}
          </h1>
          {description && (
            <p className="mt-2 max-w-2xl text-sm leading-6 text-landing-muted">{description}</p>
          )}
        </div>
        {(rightSlot || children) && (
          <div className="flex shrink-0 flex-wrap gap-2">
            {rightSlot}
            {children}
          </div>
        )}
      </header>
    );
  }

  if (isModule) {
    return (
      <header className={`flex flex-col gap-4 border-b border-border-super-admin pb-4 sm:flex-row sm:items-end sm:justify-between ${className}`.trim()}>
        <div className="min-w-0">
          {(code || eyebrow) && (
            <p className="mb-1 font-sans text-[11px] font-bold uppercase tracking-wider text-muted-super-admin">
              {code || eyebrow}
            </p>
          )}
          <h1 className="font-sans text-3xl font-bold tracking-tight text-ink-super-admin">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-base leading-relaxed text-muted-super-admin">{description}</p>
          )}
        </div>
        {(rightSlot || children) && (
          <div className="flex shrink-0 flex-wrap gap-2">
            {rightSlot}
            {children}
          </div>
        )}
      </header>
    );
  }

  return (
    <div
      className={`flex flex-col justify-between gap-4 border-border-super-admin pb-4 sm:flex-row sm:items-center ${
        bordered ? 'border-b' : ''
      } ${className}`.trim()}
    >
      <div>
        <p className="mb-1 font-sans text-[11px] font-bold uppercase tracking-wider text-muted-super-admin">
          {code && <span className="mr-1 text-primary-super-admin">{code}</span>}
          {role}
        </p>

        <h1 className="font-sans text-3xl font-bold tracking-tight text-ink-super-admin">
          {title}
        </h1>

        {description && (
          <p className="mt-1 text-base leading-relaxed text-muted-super-admin">
            {description}
          </p>
        )}
      </div>

      {rightSlot && <div className="flex shrink-0 flex-wrap gap-2 self-start sm:self-auto">{rightSlot}</div>}

      {!rightSlot && actionText && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onActionClick}
          className="shrink-0 self-start sm:self-auto"
        >
          {actionText}
        </Button>
      )}

      {children}
    </div>
  );
}
