import React from 'react';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-surface-super-admin rounded-2xl border border-border-super-admin shadow-xs overflow-hidden ${className}`.trim()}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`p-5 border-b border-border-super-admin flex items-center justify-between ${className}`.trim()}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`text-base font-sans font-bold text-ink-super-admin tracking-tight ${className}`.trim()}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '' }) {
  return (
    <p className={`text-[11px] text-muted-super-admin mt-0.5 leading-relaxed ${className}`.trim()}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = '' }) {
  return (
    <div className={`p-5 ${className}`.trim()}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`p-4 bg-surface-super-admin border-t border-border-super-admin flex items-center justify-end gap-2 ${className}`.trim()}>
      {children}
    </div>
  );
}

export function SectionCard({
  title,
  description,
  actions,
  children,
  className = '',
  headerClassName = '',
}) {
  return (
    <section className={`overflow-hidden rounded-xl border border-border-super-admin bg-white ${className}`.trim()}>
      {(title || actions) && (
        <header
          className={`flex flex-col gap-2 border-b border-border-super-admin px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${headerClassName}`.trim()}
        >
          <div>
            {title && <h2 className="text-sm font-bold text-ink-super-admin">{title}</h2>}
            {description && <p className="mt-1 text-xs text-muted-super-admin">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}
