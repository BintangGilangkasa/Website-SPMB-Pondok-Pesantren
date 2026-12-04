import { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock3, Download } from 'lucide-react';
import { Alert, Badge, Button, DetailGrid, Drawer, FileUpload } from '@/components/ui';
import { ACTIVE_PAYMENT_METHODS } from '@/data/santriPortalData';
import { formatPortalCurrency, formatPortalDate, formatPortalDateTime, getPaymentStatusLabel } from '@/utils/portalFormatters';
import { downloadPortalFile } from '@/services/santriFileService';
import PaymentInstructions from './PaymentInstructions';

export default function PaymentDetailDrawer({
  invoice,
  application,
  onClose,
  onChooseMethod,
  onSubmitProof,
  isSaving,
}) {
  const [methodId, setMethodId] = useState(() => ACTIVE_PAYMENT_METHODS.find((method) => method.label === invoice.method)?.id || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const canPay = invoice.status === 'Menunggu Pembayaran' || invoice.status === 'Bermasalah';
  const currentMethod = ACTIVE_PAYMENT_METHODS.find((method) => method.id === methodId);
  const methodIsSaved = currentMethod?.label === invoice.method;

  const handleMethodChange = (event) => {
    setMethodId(event.target.value);
    setError('');
    setMessage('');
  };

  const saveMethod = () => {
    if (!methodId) {
      setError('Pilih metode pembayaran terlebih dahulu.');
      return;
    }
    const result = onChooseMethod(invoice, methodId);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage('Metode pembayaran tersimpan. Periksa instruksi sebelum melakukan transfer.');
    setError('');
  };

  const submitProof = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!currentMethod) {
      setError('Pilih metode pembayaran yang tersedia.');
      return;
    }
    if (!methodIsSaved) {
      setError('Simpan metode pembayaran terlebih dahulu.');
      return;
    }
    if (!selectedFile) {
      setError('Pilih berkas bukti pembayaran terlebih dahulu.');
      return;
    }
    const result = await onSubmitProof(invoice, selectedFile);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSelectedFile(null);
    setMessage('Bukti tersimpan. Status pembayaran menunggu verifikasi manual pesantren.');
  };

  const downloadProof = async () => {
    setError('');
    setIsDownloading(true);
    try {
      await downloadPortalFile(invoice.proof.fileKey, invoice.proof.fileName);
    } catch (downloadError) {
      setError(downloadError.message || 'Bukti pembayaran tidak dapat dibuka di browser ini.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Drawer
      isOpen
      onClose={onClose}
      eyebrow={invoice.id}
      title={invoice.type || 'Rincian tagihan'}
      subtitle={invoice.childName || application?.childName || 'Nama santri belum tersedia'}
      size="lg"
      closeLabel="Tutup rincian tagihan"
      footer={(
        <p className="text-xs leading-5 text-muted-super-admin">
          {invoice.method ? `Metode tercatat: ${invoice.method}` : 'Metode pembayaran belum dipilih'} · Jatuh tempo {formatPortalDate(invoice.dueDate)}
        </p>
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold text-muted-super-admin">Status pembayaran</span>
        <Badge variant={invoice.status} size="md">{getPaymentStatusLabel(invoice.status)}</Badge>
      </div>

      <section className="rounded-xl border border-border-super-admin p-4" aria-label="Rincian tagihan">
        <div className="flex flex-col gap-1 border-b border-border-super-admin pb-3">
          <span className="text-xs text-muted-super-admin">Total yang harus dibayar</span>
          <strong className="break-words text-2xl text-ink-super-admin">{formatPortalCurrency(invoice.amount)}</strong>
        </div>
        <DetailGrid
          variant="muted"
          columns={2}
          className="mt-3 bg-transparent p-0"
          items={[
            { label: 'Nomor pengajuan', value: application?.id || invoice.applicationId || 'Belum tersedia' },
            { label: 'Cakupan biaya', value: invoice.scope || 'Belum tersedia' },
            { label: 'Jatuh tempo', value: formatPortalDate(invoice.dueDate) },
            { label: 'Nomor transaksi', value: invoice.transactionId || 'Belum tercatat' },
          ]}
        />
      </section>

      {invoice.status === 'Bermasalah' && (
        <Alert variant="error" icon={AlertCircle} role="alert" title="Pembayaran perlu ditindaklanjuti">
          <p className="leading-5">{invoice.issueNote || 'Periksa kembali nominal dan bukti pembayaran, lalu kirim ulang bukti yang sesuai.'}</p>
        </Alert>
      )}

      {invoice.status === 'Lunas' && (
        <Alert variant="success" icon={CheckCircle2} role="status" title="Tagihan ini sudah lunas">
          <p className="leading-5">{invoice.verifiedAt ? `Diverifikasi pada ${invoice.verifiedAt}.` : 'Pembayaran sudah dikonfirmasi oleh pesantren.'}</p>
          {invoice.proof?.fileKey && (
            <button
              type="button"
              onClick={downloadProof}
              disabled={isDownloading}
              className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-xs font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-success-foreground disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {isDownloading ? 'Membuka bukti...' : 'Unduh bukti pembayaran'}
            </button>
          )}
        </Alert>
      )}

      {invoice.status === 'Menunggu Verifikasi' && (
        <Alert variant="info" icon={Clock3} role="status" title="Menunggu konfirmasi pembayaran">
          <p className="leading-5">Bukti sudah dikirim dan akan diperiksa manual oleh pesantren. Konfirmasi otomatis provider belum tersedia.</p>
          {invoice.proof?.fileName && (
            <button
              type="button"
              onClick={downloadProof}
              disabled={isDownloading}
              className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-xs font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-info-foreground disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {isDownloading ? 'Membuka bukti…' : `Buka bukti: ${invoice.proof.fileName}`}
            </button>
          )}
        </Alert>
      )}

      {invoice.verifiedAt && <p className="text-xs text-muted-super-admin">Waktu verifikasi: {formatPortalDateTime(invoice.verifiedAt)}</p>}

      {canPay && (
        <>
          <section className="space-y-3" aria-labelledby="payment-method-title">
            <div>
              <h3 id="payment-method-title" className="text-sm font-bold text-ink-super-admin">Pilih metode pembayaran</h3>
              <p className="mt-1 text-xs leading-5 text-muted-super-admin">Metode yang tersedia saat ini mengikuti pengaturan pesantren.</p>
            </div>
            <div className="space-y-2">
              {ACTIVE_PAYMENT_METHODS.map((method) => (
                <label key={method.id} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm font-semibold transition-colors focus-within:ring-2 focus-within:ring-primary-portal-santri ${methodId === method.id ? 'border-primary-portal-santri bg-surface-accent-super-admin text-ink-super-admin' : 'border-[#818D9A] text-muted-super-admin hover:bg-surface-muted-super-admin'}`}>
                  <input type="radio" name={`payment-method-${invoice.id}`} value={method.id} checked={methodId === method.id} onChange={handleMethodChange} className="h-4 w-4 accent-primary-portal-santri" />
                  <span className="min-w-0">{method.label}</span>
                </label>
              ))}
            </div>
            {methodId !== ACTIVE_PAYMENT_METHODS.find((method) => method.label === invoice.method)?.id && (
              <Button
                variant="outline-primary"
                size="lg"
                onClick={saveMethod}
                disabled={isSaving || !methodId}
                className="w-full"
              >
                Simpan metode pembayaran
              </Button>
            )}
          </section>

          {currentMethod && <PaymentInstructions method={currentMethod.label} />}

          <form onSubmit={submitProof} className="space-y-3">
            <FileUpload
              label="Kirim bukti pembayaran"
              hint="Berkas tersimpan pada browser ini dan dipakai untuk verifikasi manual. PDF, JPG, atau PNG, maksimal 5 MB."
              disabled={isSaving || !currentMethod || !methodIsSaved}
              statusText={selectedFile?.name || 'Belum ada berkas dipilih'}
              onFileSelect={(file) => {
                setSelectedFile(file);
                setError('');
                setMessage('');
              }}
              className="border-border-super-admin"
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSaving || !currentMethod || !methodIsSaved || !selectedFile}
              className="w-full"
            >
              {isSaving ? 'Menyimpan bukti...' : 'Kirim bukti untuk diverifikasi'}
            </Button>
          </form>
        </>
      )}

      {error && <Alert variant="error" message={error} />}
      {message && <Alert variant="success" role="status" message={message} />}
    </Drawer>
  );
}
