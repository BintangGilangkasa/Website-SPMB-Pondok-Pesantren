import { useState } from 'react';
import { ArrowUpRight, CalendarDays, GraduationCap, ReceiptText } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { formatPortalCurrency, formatPortalDate, getPaymentStatusLabel } from '@/utils/portalFormatters';

export default function InvoiceCard({ invoice, application, onOpen }) {
  const [now] = useState(() => Date.now());
  const overdue = invoice.status === 'Menunggu Pembayaran'
    && invoice.dueDate
    && new Date(`${invoice.dueDate}T23:59:59`).getTime() < now;

  return (
    <article className="rounded-xl border border-border-super-admin bg-surface-super-admin p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words text-base font-bold text-ink-super-admin">{invoice.type || 'Tagihan pembayaran'}</h3>
            <Badge variant={invoice.status} size="md">{getPaymentStatusLabel(invoice.status)}</Badge>
          </div>
          <p className="mt-2 break-words text-sm font-semibold text-ink-super-admin">{invoice.childName || application?.childName || 'Nama santri belum tersedia'}</p>
          <p className="mt-1 break-all text-xs text-muted-super-admin">{invoice.id}</p>
        </div>
        <div className="sm:min-w-40 sm:text-right">
          <p className="text-xs font-medium text-muted-super-admin">Nominal tagihan</p>
          <p className="mt-1 text-lg font-bold text-ink-super-admin">{formatPortalCurrency(invoice.amount)}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 border-t border-border-super-admin pt-4 text-sm sm:grid-cols-2">
        <p className="flex min-w-0 items-start gap-2 text-muted-super-admin">
          <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-primary-portal-santri" aria-hidden="true" />
          <span className="min-w-0 break-words">{application?.id || invoice.applicationId || 'Nomor pengajuan belum tersedia'}</span>
        </p>
        <p className={`flex min-w-0 items-start gap-2 ${overdue ? 'font-semibold text-error-foreground' : 'text-muted-super-admin'}`}>
          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Jatuh tempo: {formatPortalDate(invoice.dueDate)}{overdue ? ' · Terlewat' : ''}</span>
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-border-super-admin pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex min-w-0 items-center gap-2 text-xs text-muted-super-admin">
          <ReceiptText className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="break-words">{invoice.method || 'Metode belum dipilih'}</span>
        </p>
        <Button
          variant="primary"
          size="lg"
          onClick={() => onOpen(invoice)}
          className="w-full sm:w-auto"
        >
          {invoice.status === 'Lunas' ? 'Lihat rincian' : 'Lihat dan bayar'}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </article>
  );
}
