import { Badge } from '@/components/ui';

export default function NotificationSummary({ institutionName, period, applicationCount, childCount }) {
  return (
    <section aria-label="Pesantren dan pengajuan" className="grid gap-4 rounded-xl border border-landing-border bg-white p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center sm:px-5">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wide text-landing-muted">Pesantren / Periode</p>
        <p className="mt-1 text-sm font-semibold text-landing-ink">{institutionName} <span aria-hidden="true">·</span> {period}</p>
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wide text-landing-muted">Penerima / Pengajuan</p>
        <p className="mt-1 text-sm font-semibold text-landing-ink">Semua pengajuan <span aria-hidden="true">·</span> {childCount} calon santri, {applicationCount} pengajuan</p>
      </div>
      <Badge variant="Semua status">Semua status</Badge>
    </section>
  );
}
