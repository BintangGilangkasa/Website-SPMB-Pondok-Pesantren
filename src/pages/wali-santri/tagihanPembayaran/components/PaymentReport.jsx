import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Badge, Button, EmptyTableRow, SearchInput, Select, StatCard } from '@/components/ui';
import { formatPortalCurrency, formatPortalDate, formatPortalDateTime, getPaymentStatusLabel } from '@/utils/portalFormatters';

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

export default function PaymentReport({ invoices }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Semua status');
  const filteredInvoices = useMemo(() => invoices.filter((invoice) => {
    const text = [invoice.id, invoice.applicationId, invoice.childName, invoice.type, invoice.transactionId, invoice.method]
      .join(' ').toLocaleLowerCase('id-ID');
    return (!query.trim() || text.includes(query.trim().toLocaleLowerCase('id-ID')))
      && (status === 'Semua status' || invoice.status === status);
  }), [invoices, query, status]);

  const exportCsv = () => {
    if (!filteredInvoices.length) return;
    const columns = ['Nomor tagihan', 'Nomor pengajuan', 'Nama santri', 'Jenis biaya', 'Nominal', 'Jatuh tempo', 'Metode', 'Nomor transaksi', 'Status', 'Waktu verifikasi'];
    const rows = filteredInvoices.map((invoice) => [
      invoice.id,
      invoice.applicationId,
      invoice.childName,
      invoice.type,
      invoice.amount,
      invoice.dueDate,
      invoice.method,
      invoice.transactionId,
      invoice.status,
      invoice.verifiedAt || '',
    ]);
    const blob = new Blob(['\uFEFF', [columns, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'laporan-pembayaran-wali.csv';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const paidTotal = filteredInvoices.filter((invoice) => invoice.status === 'Lunas').reduce((total, invoice) => total + Number(invoice.amount || 0), 0);

  return (
    <section className="payment-report-print space-y-4" aria-labelledby="payment-report-title">
      <div className="flex flex-col gap-3 border-b border-border-super-admin pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="payment-report-title" className="text-lg font-bold text-ink-super-admin">Laporan pembayaran</h2>
          <p className="mt-1 text-sm leading-5 text-muted-super-admin">Rekap tagihan dan transaksi pada akun wali ini.</p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="secondary" size="lg" onClick={() => window.print()} disabled={!filteredInvoices.length}>
            <Printer className="h-4 w-4" aria-hidden="true" /> Cetak
          </Button>
          <Button variant="primary" size="lg" onClick={exportCsv} disabled={!filteredInvoices.length}>
            <Download className="h-4 w-4" aria-hidden="true" /> Ekspor CSV
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard label="Tagihan dalam laporan" value={filteredInvoices.length} />
        <StatCard label="Total pembayaran lunas" value={formatPortalCurrency(paidTotal)} />
      </div>

      <div className="grid gap-3 rounded-xl border border-border-super-admin bg-surface-super-admin p-4 sm:grid-cols-[minmax(0,1fr)_13rem] print:hidden">
        <SearchInput
          label="Cari laporan"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nomor tagihan, santri, transaksi..."
          variant="portal"
          className="border-[#818D9A]"
        />
        <Select
          label="Status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          variant="portal"
          options={['Semua status', 'Menunggu Pembayaran', 'Menunggu Verifikasi', 'Bermasalah', 'Lunas']}
          labelClassName="text-xs"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-border-super-admin bg-surface-super-admin">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-surface-muted-super-admin text-xs text-muted-super-admin"><tr><th className="px-4 py-3 font-semibold">Tagihan</th><th className="px-4 py-3 font-semibold">Santri / Pengajuan</th><th className="px-4 py-3 font-semibold">Jatuh tempo</th><th className="px-4 py-3 font-semibold">Metode / transaksi</th><th className="px-4 py-3 font-semibold">Nominal</th><th className="px-4 py-3 font-semibold">Status</th></tr></thead>
            <tbody className="divide-y divide-border-super-admin">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="px-4 py-3"><p className="font-semibold text-ink-super-admin">{invoice.type || 'Tagihan'}</p><p className="mt-1 break-all text-xs text-muted-super-admin">{invoice.id}</p></td>
                  <td className="px-4 py-3"><p>{invoice.childName || 'Nama belum tersedia'}</p><p className="mt-1 break-all text-xs text-muted-super-admin">{invoice.applicationId || 'Nomor pengajuan belum tersedia'}</p></td>
                  <td className="px-4 py-3">{formatPortalDate(invoice.dueDate)}</td>
                  <td className="px-4 py-3"><p>{invoice.method || 'Belum dipilih'}</p><p className="mt-1 break-all text-xs text-muted-super-admin">{invoice.transactionId || 'Belum ada transaksi'}</p>{invoice.verifiedAt && <p className="mt-1 text-xs text-muted-super-admin">Diverifikasi {formatPortalDateTime(invoice.verifiedAt)}</p>}</td>
                  <td className="px-4 py-3 font-semibold">{formatPortalCurrency(invoice.amount)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={invoice.status} size="md">{getPaymentStatusLabel(invoice.status)}</Badge>
                  </td>
                </tr>
              ))}
              {!filteredInvoices.length && (
                <EmptyTableRow
                  colSpan={6}
                  title={invoices.length ? 'Tidak ada pembayaran yang cocok' : 'Belum ada riwayat pembayaran'}
                  description={invoices.length ? 'Ubah kata kunci atau status untuk melihat data lain.' : 'Laporan akan muncul setelah pesantren menerbitkan tagihan untuk akun ini.'}
                />
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs leading-5 text-muted-super-admin print:hidden">Ekspor hanya memuat data tagihan yang terkait dengan akun wali ini.</p>
    </section>
  );
}
