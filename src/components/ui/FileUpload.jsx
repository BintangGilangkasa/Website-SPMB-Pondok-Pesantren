import { useId } from 'react';

export default function FileUpload({
  id,
  label,
  hint = 'PDF, JPG, atau PNG; maksimal 5 MB.',
  accept = 'application/pdf,image/jpeg,image/png',
  fileName,
  statusText,
  error,
  required = false,
  disabled = false,
  isLoading = false,
  loadingText = 'Menyimpan berkas…',
  onFileSelect,
  action,
  className = '',
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = `${inputId}-hint`;
  const statusId = `${inputId}-status`;
  const errorId = `${inputId}-error`;
  const describedBy = [
    hint ? hintId : '',
    statusText ? statusId : '',
    error ? errorId : '',
  ].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`min-w-0 space-y-2 rounded-xl border border-landing-border p-4 ${className}`.trim()}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <label htmlFor={inputId} className="text-sm font-semibold text-landing-ink">
            {label}{required && <span aria-hidden="true"> *</span>}
          </label>
          {hint && <p id={hintId} className="mt-1 text-xs leading-5 text-landing-muted">{hint}</p>}
        </div>
        {fileName && (
          <span className="max-w-full break-all text-xs font-medium text-success-foreground">{fileName}</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          id={inputId}
          type="file"
          accept={accept}
          disabled={disabled || isLoading}
          onChange={(event) => {
            const selectedFile = event.target.files?.[0] || null;
            event.target.value = '';
            onFileSelect?.(selectedFile);
          }}
          aria-describedby={describedBy}
          className="min-h-11 max-w-full text-sm text-landing-ink file:mr-3 file:min-h-11 file:rounded-lg file:border-0 file:bg-landing-brand-soft file:px-3 file:font-semibold file:text-landing-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri disabled:opacity-60"
        />
        {isLoading && <span role="status" className="text-xs text-landing-muted">{loadingText}</span>}
        {action}
      </div>

      {statusText && (
        <p id={statusId} className="text-xs text-landing-muted">
          {statusText}
        </p>
      )}
      {error && <p id={errorId} role="alert" className="text-xs font-medium text-error-foreground">{error}</p>}
    </div>
  );
}
