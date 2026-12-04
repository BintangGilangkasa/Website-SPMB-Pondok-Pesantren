import { useId } from 'react';

export default function Switch({
  id,
  label,
  checked = false,
  onChange,
  disabled = false,
  activeText = 'Aktif',
  inactiveText = 'Nonaktif',
  className = '',
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <label
      htmlFor={inputId}
      className={`flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border-super-admin bg-white px-3 text-sm font-medium text-ink-super-admin focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary-admin-institusi ${className}`.trim()}
    >
      <input
        id={inputId}
        type="checkbox"
        role="switch"
        checked={Boolean(checked)}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
        className="peer sr-only"
      />
      <span>{label}</span>
      <span className="ml-auto text-xs font-semibold text-muted-super-admin">
        {checked ? activeText : inactiveText}
      </span>
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full bg-disabled-super-admin transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-primary-admin-institusi peer-checked:after:translate-x-5"
      />
    </label>
  );
}
