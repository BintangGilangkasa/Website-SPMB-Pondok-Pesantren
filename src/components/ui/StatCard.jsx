import React from 'react';

const TONE_MAP = {
  info: 'bg-info-surface text-info-foreground',
  success: 'bg-success-surface text-success-foreground',
  warning: 'bg-warning-surface text-warning-foreground',
  error: 'bg-error-surface text-error-foreground',
  neutral: 'bg-surface-muted-super-admin text-muted-super-admin',
};

export default function StatCard({
  label,
  title,
  value,
  description,
  note,
  subtitle,
  icon: Icon,
  tone = 'info',
  className = '',
}) {
  const heading = label || title;
  const subtext = description || note || subtitle;
  const iconTone = TONE_MAP[tone] || TONE_MAP.info;

  return (
    <article className={`rounded-xl border border-border-super-admin bg-surface-super-admin p-4 ${className}`.trim()}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold leading-5 text-muted-super-admin">{heading}</p>
        {Icon && (
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconTone}`}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-2 break-words text-2xl font-bold leading-tight text-ink-super-admin">{value}</p>
      {subtext && <p className="mt-1.5 text-xs leading-5 text-muted-super-admin">{subtext}</p>}
    </article>
  );
}
