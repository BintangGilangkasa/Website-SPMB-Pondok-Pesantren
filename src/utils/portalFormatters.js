import { formatRupiah } from './formatCurrency';
import { formatDate, formatDateTime } from './formatDate';

const PAYMENT_STATUS_LABELS = {
  'Menunggu Pembayaran': 'Menunggu pembayaran',
  'Menunggu Verifikasi': 'Menunggu verifikasi',
  Bermasalah: 'Perlu tindak lanjut',
  Lunas: 'Lunas',
};

export function getPaymentStatusLabel(status) {
  return PAYMENT_STATUS_LABELS[status] || status || 'Status belum tersedia';
}

export function formatPortalCurrency(value) {
  if (!Number.isFinite(Number(value))) return 'Belum ditetapkan';
  return formatRupiah(value);
}

export function formatPortalDate(value) {
  return formatDate(value, { dateStyle: 'long' }, 'Belum ditetapkan');
}

export function formatPortalDateTime(value) {
  return formatDateTime(value, 'Belum tersedia');
}
