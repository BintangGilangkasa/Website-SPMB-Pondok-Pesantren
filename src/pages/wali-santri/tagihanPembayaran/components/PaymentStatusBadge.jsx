const statusStyles = {
  'Menunggu Pembayaran': 'border-warning-border bg-warning-surface text-warning-foreground',
  'Menunggu Verifikasi': 'border-info-border bg-info-surface text-info-foreground',
  Bermasalah: 'border-error-border bg-error-surface text-error-foreground',
  Lunas: 'border-success-border bg-success-surface text-success-foreground',
};

const statusLabels = {
  'Menunggu Pembayaran': 'Menunggu pembayaran',
  'Menunggu Verifikasi': 'Menunggu verifikasi',
  Bermasalah: 'Perlu tindak lanjut',
  Lunas: 'Lunas',
};

export default function PaymentStatusBadge({ status }) {
  return (
    <span className={`inline-flex min-h-7 items-center rounded-full border px-2.5 text-xs font-semibold ${statusStyles[status] || 'border-border-super-admin bg-surface-muted-super-admin text-muted-super-admin'}`}>
      {statusLabels[status] || status || 'Status belum tersedia'}
    </span>
  );
}
