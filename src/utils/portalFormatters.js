export function formatPortalCurrency(value) {
  if (!Number.isFinite(Number(value))) return 'Belum ditetapkan';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export function formatPortalDate(value) {
  if (!value) return 'Belum ditetapkan';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Belum ditetapkan';
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(date);
}

export function formatPortalDateTime(value) {
  if (!value) return 'Belum tersedia';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
