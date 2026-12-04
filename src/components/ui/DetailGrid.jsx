const COLUMN_CLASSES = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
};

const VARIANT_STYLES = {
  bordered: {
    list: 'grid gap-3',
    item: 'min-w-0 rounded-lg border border-border-super-admin p-3',
  },
  paper: {
    list: 'grid gap-x-4 gap-y-3 rounded-xl border border-landing-border bg-landing-paper/70 p-4',
    item: 'min-w-0',
  },
  muted: {
    list: 'grid gap-x-4 gap-y-3 rounded-xl bg-surface-muted-super-admin p-4',
    item: 'min-w-0',
  },
  surface: {
    list: 'grid gap-3 rounded-xl border border-border-super-admin bg-surface-super-admin p-4',
    item: 'min-w-0',
  },
};

export default function DetailGrid({
  items = [],
  columns = 2,
  variant = 'bordered',
  className = '',
  itemClassName = '',
}) {
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.bordered;
  const colClass = COLUMN_CLASSES[columns] || COLUMN_CLASSES[2];

  return (
    <dl className={`${style.list} ${colClass} ${className}`.trim()}>
      {items.map(({ label, value, fullWidth }) => (
        <div
          key={label}
          className={`${style.item} ${fullWidth ? 'sm:col-span-full' : ''} ${itemClassName}`.trim()}
        >
          <dt className="text-xs text-muted-super-admin">{label}</dt>
          <dd className="mt-1 break-words text-sm font-semibold text-ink-super-admin">
            {value ?? 'Belum tersedia'}
          </dd>
        </div>
      ))}
    </dl>
  );
}
