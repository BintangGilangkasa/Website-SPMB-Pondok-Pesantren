import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const STATUS_COLORS = {
  PAID: 'var(--color-success)',
  PENDING: 'var(--color-warning-foreground)',
  UNPAID: 'var(--color-error-foreground)',
};

function CustomPieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const total = item.payload.total || 0;
  const percentage = total ? Math.round((item.value / total) * 100) : 0;
  return (
    <div className="rounded-xl border border-sidebar-active-border-super-admin bg-sidebar-super-admin p-2.5 text-xs text-on-emphasis-super-admin shadow-lg">
      <p className="font-bold" style={{ color: item.payload.color }}>{item.name}</p>
      <p className="mt-0.5 font-mono text-sidebar-muted-super-admin">{item.value} invoice ({percentage}%)</p>
    </div>
  );
}

export default function PaymentStatusPieChart({ transactions = [] }) {
  const counts = transactions.reduce((summary, transaction) => {
    summary[transaction.status] = (summary[transaction.status] || 0) + 1;
    return summary;
  }, {});
  const data = ['PAID', 'PENDING', 'UNPAID'].map((status) => ({
    name: status === 'PAID' ? 'Lunas' : status === 'PENDING' ? 'Menunggu' : 'Belum lunas',
    value: counts[status] || 0,
    total: transactions.length,
    color: STATUS_COLORS[status],
  }));

  return (
    <section className="flex h-full flex-col justify-between space-y-4 rounded-2xl border border-border-super-admin bg-surface-super-admin p-6 shadow-xs" aria-labelledby="invoice-status-title">
      <div><h3 id="invoice-status-title" className="text-base font-semibold text-ink-super-admin">Komposisi status invoice</h3><p className="mt-0.5 text-[11px] text-muted-super-admin">Berdasarkan invoice yang sedang ditampilkan</p></div>
      {transactions.length ? <div className="h-56 w-full"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={data.filter((item) => item.value > 0).length > 1 ? 4 : 0} dataKey="value">{data.map((item) => <Cell key={item.name} fill={item.color} stroke="none" />)}</Pie><Tooltip content={<CustomPieTooltip />} /><Legend verticalAlign="bottom" height={36} iconType="circle" formatter={(value) => <span className="ml-1 text-[11px] font-semibold text-ink-super-admin">{value}</span>} /></PieChart></ResponsiveContainer></div> : <p className="flex h-56 items-center justify-center text-sm text-muted-super-admin">Belum ada invoice untuk filter ini.</p>}
    </section>
  );
}
