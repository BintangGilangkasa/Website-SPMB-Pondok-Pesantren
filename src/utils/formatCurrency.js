const currencyFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export function formatRupiah(amount) {
  return currencyFormatter.format(Number(amount) || 0);
}

export const formatCurrency = formatRupiah;
