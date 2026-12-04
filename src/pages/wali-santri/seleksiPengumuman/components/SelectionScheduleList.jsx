import { CalendarDays, Clock3 } from 'lucide-react';
import { Badge, EmptyState } from '@/components/ui';
import { formatDate } from '@/utils/formatDate';

export default function SelectionScheduleList({ schedules, offering }) {
  return (
    <section aria-labelledby="selection-schedule-title" className="space-y-3">
      <div>
        <h2 id="selection-schedule-title" className="text-lg font-bold text-ink-super-admin">Jadwal seleksi</h2>
        <p className="mt-1 text-sm text-muted-super-admin">Jadwal yang diterbitkan untuk jalur {offering}.</p>
      </div>
      {schedules.length ? schedules.map((schedule) => (
        <article key={schedule.id} className="flex flex-col gap-4 rounded-xl border border-border-super-admin bg-surface-super-admin p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
          <div className="flex min-w-0 gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-info-surface text-info-foreground">
              <CalendarDays className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-ink-super-admin">{schedule.title}</h3>
              <p className="mt-1 text-sm text-muted-super-admin">{schedule.location}</p>
              <dl className="mt-3 grid gap-x-5 gap-y-2 text-xs sm:grid-cols-2">
                <div><dt className="text-muted-super-admin">Tanggal</dt><dd className="mt-0.5 font-semibold text-ink-super-admin">{formatDate(schedule.date)}</dd></div>
                <div><dt className="text-muted-super-admin">Waktu</dt><dd className="mt-0.5 flex items-center gap-1 font-semibold text-ink-super-admin"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" />{schedule.time}</dd></div>
              </dl>
            </div>
          </div>
          <Badge variant={schedule.required ? 'Wajib' : 'Opsional'}>{schedule.required ? 'Wajib' : 'Opsional'}</Badge>
        </article>
      )) : (
        <EmptyState
          title="Belum ada jadwal untuk jalur ini"
          description="Jadwal akan tampil setelah pesantren menerbitkannya."
        />
      )}
    </section>
  );
}
