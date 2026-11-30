import { useId, useState } from 'react';
import { downloadPortalFile, savePortalFile, validatePortalFile } from '@/services/santriFileService';

export default function PortalFileUpload({
  label,
  scopeKey,
  documentKey,
  file,
  onUploaded,
  required = false,
  disabled = false,
}) {
  const inputId = useId();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');

  const handleChange = async (event) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = '';
    const validationError = validatePortalFile(selectedFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setIsSaving(true);
    const key = `${scopeKey}:${documentKey}`;

    try {
      await savePortalFile(key, selectedFile);
      const result = await onUploaded({
        name: label,
        status: 'Lengkap',
        fileKey: key,
        fileName: selectedFile.name,
        fileType: selectedFile.type,
        fileSize: selectedFile.size,
        uploadedAt: new Date().toISOString(),
      });
      if (result?.ok === false) {
        setError(result.error || 'Berkas belum dapat ditautkan ke data pengajuan.');
      }
    } catch (uploadError) {
      setError(uploadError.message || 'Berkas tidak dapat disimpan. Coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = async () => {
    setDownloadError('');
    try {
      await downloadPortalFile(file.fileKey, file.fileName);
    } catch (downloadError) {
      setDownloadError(downloadError.message || 'Berkas tidak dapat dibuka.');
    }
  };

  return (
    <div className="min-w-0 space-y-2 rounded-xl border border-landing-border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <label htmlFor={inputId} className="text-sm font-semibold text-landing-ink">
            {label}{required && <span aria-hidden="true"> *</span>}
          </label>
          <p className="mt-1 text-xs leading-5 text-landing-muted">PDF, JPG, atau PNG; maksimal 5 MB.</p>
        </div>
        {file?.fileName && (
          <span className="max-w-full break-all text-xs font-medium text-success-foreground">{file.fileName}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          id={inputId}
          type="file"
          accept="application/pdf,image/jpeg,image/png"
          disabled={disabled || isSaving}
          onChange={handleChange}
          aria-describedby={`${inputId}-hint ${error ? `${inputId}-error` : ''}`.trim()}
          className="min-h-11 max-w-full text-sm text-landing-ink file:mr-3 file:min-h-11 file:rounded-lg file:border-0 file:bg-landing-brand-soft file:px-3 file:font-semibold file:text-landing-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri disabled:opacity-60"
        />
        {isSaving && <span role="status" className="text-xs text-landing-muted">Menyimpan berkas…</span>}
        {file?.fileKey && (
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-landing-brand underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri"
          >
            Unduh berkas
          </button>
        )}
      </div>
      <p id={`${inputId}-hint`} className="text-xs text-landing-muted">
        {file?.status === 'Terverifikasi'
          ? 'Dokumen sudah diverifikasi pesantren.'
          : file?.status && file.status !== 'Lengkap'
            ? `Status dokumen: ${file.status}.`
            : file?.fileName
              ? 'Berkas tersimpan di browser ini.'
              : 'Berkas belum diunggah.'}
      </p>
      {error && <p id={`${inputId}-error`} role="alert" className="text-xs font-medium text-error-foreground">{error}</p>}
      {downloadError && <p role="alert" className="text-xs font-medium text-error-foreground">{downloadError}</p>}
    </div>
  );
}
