const VARIANT_STYLES = {
  segmented: {
    container: 'inline-flex flex-wrap gap-1 rounded-lg border border-border-super-admin bg-surface-muted-super-admin p-1',
    button: 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-super-admin',
    active: 'bg-surface-super-admin text-primary-super-admin shadow-xs',
    inactive: 'text-muted-super-admin hover:text-ink-super-admin',
  },
  'segmented-primary': {
    container: 'inline-flex flex-wrap gap-1 rounded-xl border border-border-super-admin bg-surface-super-admin p-1',
    button: 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-super-admin',
    active: 'bg-primary-super-admin text-on-emphasis-super-admin',
    inactive: 'text-muted-super-admin hover:bg-surface-muted-super-admin',
  },
  pills: {
    container: 'flex flex-wrap gap-2',
    button: 'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-brand',
    active: 'border-landing-brand bg-landing-brand text-white',
    inactive: 'border-landing-border bg-white text-landing-ink hover:bg-landing-paper',
  },
  unstyled: {
    container: '',
    button: '',
    active: '',
    inactive: '',
  },
};

export default function ToggleGroup({
  label,
  items = [],
  value,
  onChange,
  variant = 'unstyled',
  className = '',
  buttonClassName = '',
  activeButtonClassName = '',
  inactiveButtonClassName = '',
}) {
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.unstyled;

  return (
    <div role="group" aria-label={label} className={`${style.container} ${className}`.trim()}>
      {items.map(({ id, label: itemLabel, icon: Icon }) => {
        const isActive = value === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange?.(id)}
            className={`${style.button} ${buttonClassName} ${
              isActive ? `${style.active} ${activeButtonClassName}` : `${style.inactive} ${inactiveButtonClassName}`
            }`.trim()}
          >
            {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
            {itemLabel}
          </button>
        );
      })}
    </div>
  );
}
