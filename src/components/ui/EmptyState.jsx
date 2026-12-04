import { Link } from 'react-router-dom';
import Button from './Button';

export default function EmptyState({
  title,
  description,
  children,
  icon: Icon,
  action,
  actionLabel,
  to,
  onAction,
  tone = 'light',
  dashed = true,
  align = 'left',
  className = '',
}) {
  const isInverse = tone === 'inverse';
  const surfaceClass = isInverse
    ? 'border-white/20 bg-white/5 text-white/80'
    : 'border-border-super-admin bg-surface-super-admin text-ink-super-admin';

  if (children && !title && !description && !Icon && !action && !actionLabel) {
    return (
      <p
        className={`rounded-2xl border ${dashed ? 'border-dashed' : ''} px-5 py-6 text-sm leading-relaxed ${
          isInverse
            ? 'border-white/20 bg-white/5 text-white/80'
            : 'border-landing-border bg-landing-surface/80 text-landing-muted'
        } ${className}`.trim()}
      >
        {children}
      </p>
    );
  }

  return (
    <div
      className={`rounded-xl border ${dashed ? 'border-dashed' : ''} p-6 ${
        align === 'center' ? 'text-center' : ''
      } ${surfaceClass} ${className}`.trim()}
    >
      <div className={`flex ${align === 'center' ? 'flex-col items-center' : 'items-start gap-4'}`}>
        {Icon && (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-accent-super-admin text-primary-portal-santri">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          {title && <h3 className="text-base font-bold text-ink-super-admin">{title}</h3>}
          {description && (
            <p className={`text-sm leading-6 text-muted-super-admin ${title ? 'mt-1' : ''} ${align === 'left' ? 'max-w-xl' : ''}`.trim()}>
              {description}
            </p>
          )}
          {children}
          {(action || actionLabel) && (
            <div className="mt-4">
              {action || (
                to ? (
                  <Button as={Link} to={to} size="lg">
                    {actionLabel}
                  </Button>
                ) : (
                  <Button onClick={onAction} size="lg">
                    {actionLabel}
                  </Button>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyTableRow({
  colSpan,
  query = false,
  title,
  description,
  emptyText = 'Belum ada data untuk ditampilkan.',
  noMatchText = 'Tidak ada data yang cocok dengan pencarian atau filter.',
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-muted-super-admin">
        {title ? (
          <>
            <p className="text-sm font-semibold text-ink-super-admin">{title}</p>
            {description && <p className="mt-1 text-xs leading-5 text-muted-super-admin">{description}</p>}
          </>
        ) : (
          query ? noMatchText : emptyText
        )}
      </td>
    </tr>
  );
}
