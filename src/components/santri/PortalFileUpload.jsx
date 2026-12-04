import { useState } from 'react';
import { FileUpload } from '@/components/ui';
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
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');

  const handleFileSelect = async (selectedFile) => {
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
    } catch (err) {
      setDownloadError(err.message || 'Berkas tidak dapat dibuka.');
    }
  };

  const statusText = file?.status === 'Terverifikasi'
    ? 'Dokumen sudah diverifikasi pesantren.'
    : file?.status && file.status !== 'Lengkap'
      ? `Status dokumen: ${file.status}.`
      : file?.fileName
        ? 'Berkas tersimpan di browser ini.'
        : 'Berkas belum diunggah.';

  return (
    <FileUpload
      label={label}
      required={required}
      disabled={disabled}
      isLoading={isSaving}
      fileName={file?.fileName}
      statusText={statusText}
      error={error || downloadError}
      onFileSelect={handleFileSelect}
      action={file?.fileKey ? (
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-landing-brand underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri"
        >
          Unduh berkas
        </button>
      ) : null}
    />
  );
}
