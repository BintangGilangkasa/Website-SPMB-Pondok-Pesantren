import { useId } from 'react';

export default function Checkbox({
  id,
  label,
  checked = false,
  onChange,
  disabled = false,
  className = '',
  inputClassName = '',
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <label
      htmlFor={inputId}
      className={`flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-5 text-ink-super-admin ${className}`.trim()}
    >
      <input
        id={inputId}
        type="checkbox"
        checked={Boolean(checked)}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked, event)}
        className={`mt-0.5 h-4 w-4 shrink-0 accent-primary-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin ${inputClassName}`.trim()}
      />
      <span>{label}</span>
    </label>
  );
}
