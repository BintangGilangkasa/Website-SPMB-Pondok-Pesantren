import { CheckCheck } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';
import NotificationCard from './NotificationCard';

export default function NotificationList({ notifications, hasUnread, onOpen, onMarkAllRead }) {
  return (
    <section aria-labelledby="notification-list-title" className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="notification-list-title" className="text-base font-bold text-landing-ink">Pemberitahuan terbaru</h2>
          <p className="mt-1 text-xs text-landing-muted">Terbaru dulu <span aria-hidden="true">·</span> data contoh</p>
        </div>
        {hasUnread && (
          <Button
            variant="ghost"
            size="lg"
            onClick={onMarkAllRead}
            className="self-start px-2 text-xs text-landing-brand hover:bg-landing-paper sm:self-auto"
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" /> Tandai semua dibaca
          </Button>
        )}
      </div>

      {notifications.length ? (
        <ul className="space-y-2">
          {notifications.map((notification) => (
            <li key={notification.id}>
              <NotificationCard notification={notification} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Tidak ada pesan yang cocok"
          description="Ubah filter status, pilihan anak, atau kata pencarian."
          className="border-landing-border bg-white sm:p-8"
        />
      )}
    </section>
  );
}
