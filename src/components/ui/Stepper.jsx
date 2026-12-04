import { Check } from 'lucide-react';

const COLUMN_CLASSES = {
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 xl:grid-cols-4',
};

export default function Stepper({
  steps = [],
  ariaLabel = 'Tahapan',
  variant = 'numbered',
  columns = 3,
  className = '',
}) {
  if (variant === 'cards') {
    return (
      <ol aria-label={ariaLabel} className={`grid grid-cols-3 gap-2 ${className}`.trim()}>
        {steps.map(({ label, mobileLabel, status = 'pending', icon: Icon }, index) => {
          const stepNumber = index + 1;
          const isCurrent = status === 'active';
          const isComplete = status === 'complete';

          return (
            <li key={label} aria-current={isCurrent ? 'step' : undefined} className="min-w-0">
              <div
                className={`flex min-h-12 items-center gap-2 rounded-xl border px-2.5 py-2 sm:px-3 ${
                  isCurrent
                    ? 'border-info-border bg-info-surface text-info-foreground'
                    : isComplete
                      ? 'border-success-border bg-success-surface text-success-foreground'
                      : 'border-border-super-admin bg-surface-muted-super-admin text-muted-super-admin'
                }`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white">
                  {isComplete ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : Icon ? (
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <span className="text-xs font-bold">{stepNumber}</span>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block text-[9px] font-semibold uppercase tracking-wide sm:text-[10px]">
                    Tahap {stepNumber}
                  </span>
                  {mobileLabel && (
                    <span className="block truncate text-[10px] font-bold sm:hidden">{mobileLabel}</span>
                  )}
                  <span className={`${mobileLabel ? 'hidden sm:block' : 'block'} truncate text-xs font-bold`}>
                    {label}
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol aria-label={ariaLabel} className={`grid gap-3 ${COLUMN_CLASSES[columns] || COLUMN_CLASSES[3]} ${className}`.trim()}>
      {steps.map(({ label, description, status = 'pending' }, index) => {
        const isComplete = status === 'complete';
        const isActive = status === 'active';

        return (
          <li
            key={label}
            aria-current={isActive ? 'step' : undefined}
            className="flex items-start gap-3 rounded-xl border border-border-super-admin bg-white p-3"
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                isComplete
                  ? 'border-success-border bg-success-surface text-success-foreground'
                  : isActive
                    ? 'border-info-border bg-info-surface text-info-foreground'
                    : 'border-border-super-admin bg-surface-muted-super-admin text-muted-super-admin'
              }`}
            >
              {isComplete ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
            </span>
            <div className="min-w-0">
              <p className={`text-xs font-bold leading-5 text-ink-super-admin ${!description ? 'pt-1 font-semibold' : ''}`.trim()}>
                {label}
              </p>
              {description && (
                <p className="mt-1 text-xs leading-5 text-muted-super-admin">{description}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
