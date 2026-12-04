import { Badge, Button } from '@/components/ui';

export default function NotificationCard({ notification, onOpen }) {
  return (
    <article className="grid gap-3 rounded-xl border border-landing-border bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5">
      <button
        type="button"
        onClick={() => onOpen(notification)}
        className="flex min-w-0 gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-brand"
      >
        <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${notification.isRead ? 'bg-success-foreground' : 'bg-warning-foreground'}`} aria-hidden="true" />
        <span className="min-w-0">
          <span className="block text-sm font-bold text-landing-ink">{notification.title}</span>
          <span className="mt-1.5 block text-xs text-landing-muted">
            {notification.childName} <span aria-hidden="true">·</span> {notification.date}
          </span>
          <span className="mt-1 block text-xs leading-5 text-landing-muted">{notification.message}</span>
        </span>
      </button>

      <div className="flex items-center justify-between gap-2 pl-5 sm:justify-end sm:pl-0">
        <Badge variant={notification.isRead ? 'Dibaca' : 'Belum dibaca'}>
          {notification.isRead ? 'Dibaca' : 'Belum dibaca'}
        </Badge>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => onOpen(notification)}
          className="shrink-0 border-landing-border text-xs text-landing-ink hover:bg-landing-paper"
        >
          Buka detail
        </Button>
      </div>
    </article>
  );
}
