import { FileText } from 'lucide-react';
import { Badge, EmptyState } from '@/components/ui';

export default function SelectionAnnouncementList({ announcements }) {
  return (
    <section aria-labelledby="selection-announcements-title" className="space-y-3">
      <div>
        <h2 id="selection-announcements-title" className="text-lg font-bold text-ink-super-admin">Pengumuman seleksi</h2>
        <p className="mt-1 text-sm text-muted-super-admin">Keputusan dan pemberitahuan yang sudah diterbitkan untuk pengajuan ini.</p>
      </div>
      {announcements.length ? (
        <ul className="divide-y divide-border-super-admin rounded-xl border border-border-super-admin bg-surface-super-admin">
          {announcements.map((announcement, index) => (
            <li key={`${announcement.date}-${index}`} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-info-surface text-info-foreground"><FileText className="h-4 w-4" aria-hidden="true" /></span>
                <div>
                  <p className="text-sm font-semibold text-ink-super-admin">{announcement.label}</p>
                  <p className="mt-1 text-xs text-muted-super-admin">{announcement.date}</p>
                </div>
              </div>
              <Badge variant="Diumumkan">Diumumkan</Badge>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Belum ada pengumuman"
          description="Pengumuman akan muncul di sini setelah pesantren menerbitkan hasil seleksi."
        />
      )}
    </section>
  );
}
