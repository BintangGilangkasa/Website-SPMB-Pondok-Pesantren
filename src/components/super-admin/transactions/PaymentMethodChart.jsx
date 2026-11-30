import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const formatRupiah = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

function CustomMethodTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-sidebar-active-border-super-admin bg-sidebar-super-admin p-2.5 text-xs text-on-emphasis-super-admin shadow-lg">
      <p className="font-bold text-sidebar-foreground-super-admin">{item.method}</p>
      <p className="mt-0.5 text-sidebar-muted-super-admin">Volume: <span className="font-bold text-primary-super-admin">{formatRupiah(item.nominal)}</span></p>
    </div>
  );
}

export default function PaymentMethodChart({ transactions = [] }) {
  const methodTotals = transactions.reduce((summary, transaction) => {
    const method = transaction.method || 'Tidak diketahui';
    const nominal = Number(String(transaction.amount).replace(/\D/g, '')) || 0;
    summary.set(method, (summary.get(method) || 0) + nominal);
    return summary;
  }, new Map());
  const data = [...methodTotals].map(([method, nominal]) => ({ method, nominal }));

  return (
    <section className="flex h-full flex-col justify-between space-y-4 rounded-2xl border border-border-super-admin bg-surface-super-admin p-6 shadow-xs" aria-labelledby="payment-method-title">
      <div><h3 id="payment-method-title" className="text-base font-semibold text-ink-super-admin">Volume per metode pembayaran</h3><p className="mt-0.5 text-[11px] text-muted-super-admin">Akumulasi nominal dari invoice yang sedang ditampilkan</p></div>
      {data.length ? <div className="h-56 w-full pt-2"><ResponsiveContainer width="100%" height="100%"><BarChart layout="vertical" data={data} margin={{ top: 5, right: 20, left: 25, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border-super-admin)" /><XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-super-admin)', fontSize: 10 }} tickFormatter={(value) => `Rp ${(value / 1_000_000).toFixed(1)} jt`} /><YAxis type="category" dataKey="method" axisLine={false} tickLine={false} width={115} tick={{ fill: 'var(--color-ink-super-admin)', fontSize: 10, fontWeight: 600 }} /><Tooltip content={<CustomMethodTooltip />} cursor={{ fill: 'var(--color-surface-accent-super-admin)' }} /><Bar dataKey="nominal" fill="var(--color-primary-super-admin)" radius={[0, 6, 6, 0]} barSize={18} /></BarChart></ResponsiveContainer></div> : <p className="flex h-56 items-center justify-center text-sm text-muted-super-admin">Belum ada metode pembayaran untuk filter ini.</p>}
    </section>
  );
}
