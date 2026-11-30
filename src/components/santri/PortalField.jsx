export const portalFieldClassName = 'min-h-11 w-full rounded-lg border border-[#818D9A] bg-white px-3 py-2 text-sm text-landing-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri disabled:cursor-not-allowed disabled:bg-landing-paper';

export default function PortalField({
  as: Element = 'input',
  id,
  label,
  error,
  help,
  required = false,
  className = '',
  children,
  ...props
}) {
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const describedBy = [help ? helpId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;
  const controlProps = {
    id,
    required,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
    className: `${portalFieldClassName} ${className}`.trim(),
    ...props,
  };

  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-landing-ink">
        {label}{required && <span aria-hidden="true"> *</span>}
      </label>
      {Element === 'input'
        ? <input {...controlProps} />
        : <Element {...controlProps}>{children}</Element>}
      {help && <p id={helpId} className="text-xs leading-5 text-landing-muted">{help}</p>}
      {error && <p id={errorId} role="alert" className="text-xs font-medium text-error-foreground">{error}</p>}
    </div>
  );
}
