import React from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';

const VARIANT_STYLES = {
  info: 'border-info-border bg-info-surface text-info-foreground',
  success: 'border-success-border bg-success-surface text-success-foreground',
  warning: 'border-warning-border bg-warning-surface text-warning-foreground',
  error: 'border-error-border bg-error-surface text-error-foreground',
  neutral: 'border-border-super-admin bg-surface-super-admin text-ink-super-admin',
};

const ICON_MAP = {
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  error: AlertCircle,
  neutral: Info,
};

export default function Alert({
  variant = 'info',
  title,
  message,
  children,
  showIcon = false,
  icon: CustomIcon,
  role,
  ariaLive,
  className = '',
}) {
  const content = children ?? message;
  if (!content && !title) return null;

  const isError = variant === 'error';
  const resolvedRole = role ?? (isError ? 'alert' : 'status');
  const resolvedAriaLive = ariaLive ?? (resolvedRole === 'alert' ? 'assertive' : resolvedRole === 'status' ? 'polite' : undefined);
  const Icon = CustomIcon || ICON_MAP[variant] || Info;

  return (
    <div
      role={resolvedRole}
      aria-live={resolvedAriaLive}
      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm leading-relaxed ${
        VARIANT_STYLES[variant] || VARIANT_STYLES.info
      } ${className}`.trim()}
    >
      {(showIcon || CustomIcon) && (
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {content && (
          <div className={title ? 'mt-1' : undefined}>
            {content}
          </div>
        )}
      </div>
    </div>
  );
}
