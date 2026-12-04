import { AlertCircle, Building2, Check, Clock3, Upload } from 'lucide-react';

export default function PaymentInstructions({ method }) {
  if (method !== 'Transfer bank') {
    return (
      <div className="rounded-xl border border-warning-border bg-warning-surface p-4 text-sm text-warning-foreground" role="note">
        Instruksi untuk metode ini belum tersedia. Hubungi sekretariat pesantren sebelum melakukan pembayaran.
      </div>
    );
  }

  return (
    <section className="space-y-3 rounded-xl border border-info-border bg-info-surface p-4" aria-labelledby="payment-instruction-title">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-info-foreground">
          <Building2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 id="payment-instruction-title" className="text-sm font-bold text-ink-super-admin">Instruksi transfer bank</h3>
          <p className="mt-1 text-xs leading-5 text-muted-super-admin">Nomor rekening tujuan belum tersedia di portal. Minta rekening resmi kepada sekretariat pesantren sebelum transfer.</p>
        </div>
      </div>
      <ol className="space-y-2 text-xs leading-5 text-ink-super-admin">
        <li className="flex gap-2"><span className="mt-0.5 text-info-foreground"><Check className="h-4 w-4" aria-hidden="true" /></span><span>Pastikan nomor tagihan dan nominal sesuai rincian.</span></li>
        <li className="flex gap-2"><span className="mt-0.5 text-info-foreground"><Upload className="h-4 w-4" aria-hidden="true" /></span><span>Setelah transfer, unggah bukti dalam format PDF, JPG, atau PNG.</span></li>
        <li className="flex gap-2"><span className="mt-0.5 text-info-foreground"><Clock3 className="h-4 w-4" aria-hidden="true" /></span><span>Pembayaran menunggu pemeriksaan manual pesantren. Portal ini belum menerima konfirmasi otomatis dari payment gateway.</span></li>
      </ol>
      <p className="flex items-start gap-2 border-t border-info-border pt-3 text-xs leading-5 text-warning-foreground">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        Jangan mengirim pembayaran ke rekening yang belum dikonfirmasi oleh pesantren.
      </p>
    </section>
  );
}
