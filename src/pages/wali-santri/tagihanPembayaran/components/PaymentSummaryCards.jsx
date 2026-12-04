import { CircleCheck, Clock3, ReceiptText } from 'lucide-react';
import { StatCard } from '@/components/ui';
import { formatPortalCurrency } from '@/utils/portalFormatters';

const cards = [
  { key: 'all', label: 'Jumlah tagihan', icon: ReceiptText },
  { key: 'pending', label: 'Belum lunas', icon: Clock3 },
  { key: 'paid', label: 'Sudah dibayar', icon: CircleCheck },
];

export default function PaymentSummaryCards({ invoices }) {
  const totals = {
    all: { value: invoices.length, note: 'tagihan pada akun ini', isCurrency: false },
    pending: {
      value: invoices.filter((invoice) => invoice.status !== 'Lunas').reduce((sum, invoice) => sum + Number(invoice.amount || 0), 0),
      note: `${invoices.filter((invoice) => invoice.status !== 'Lunas').length} tagihan belum lunas`,
      isCurrency: true,
    },
    paid: {
      value: invoices.filter((invoice) => invoice.status === 'Lunas').reduce((sum, invoice) => sum + Number(invoice.amount || 0), 0),
      note: `${invoices.filter((invoice) => invoice.status === 'Lunas').length} tagihan lunas`,
      isCurrency: true,
    },
  };

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Ringkasan tagihan">
      {cards.map(({ key, label, icon }) => {
        const total = totals[key];
        return (
          <StatCard
            key={key}
            label={label}
            icon={icon}
            value={total.isCurrency ? formatPortalCurrency(total.value) : total.value}
            description={total.note}
          />
        );
      })}
    </section>
  );
}
