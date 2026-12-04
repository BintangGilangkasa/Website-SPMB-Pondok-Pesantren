import { Link } from 'react-router-dom';
import { Button, DetailGrid, Drawer } from '@/components/ui';

export default function NotificationDetailDrawer({ notification, onClose, onToggleRead }) {
  if (!notification) return null;

  return (
    <Drawer
      isOpen={Boolean(notification)}
      onClose={onClose}
      title={notification.title}
      subtitle={`${notification.childName} · ${notification.date} · ${notification.applicationId}`}
      footer={(
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <Button variant="secondary" size="lg" onClick={() => onToggleRead(notification)}>
            Tandai {notification.isRead ? 'belum dibaca' : 'sudah dibaca'}
          </Button>
          <Button as={Link} to={notification.href} onClick={onClose} variant="primary" size="lg">
            {notification.actionLabel}
          </Button>
        </div>
      )}
    >
      <DetailGrid
        variant="surface"
        columns={2}
        items={[
          { label: 'Calon santri', value: notification.childName },
          { label: 'Nomor pengajuan', value: notification.applicationId },
          { label: 'Kategori', value: notification.category },
          { label: 'Status pesan', value: notification.isRead ? 'Sudah dibaca' : 'Belum dibaca' },
        ]}
      />

      <section aria-labelledby="notification-message-title" className="space-y-2">
        <h3 id="notification-message-title" className="text-sm font-bold text-ink-super-admin">Isi pemberitahuan</h3>
        <p className="rounded-xl border border-border-super-admin bg-white p-4 text-sm leading-6 text-muted-super-admin">{notification.message}</p>
      </section>
      <p className="text-xs leading-5 text-muted-super-admin">Pemberitahuan ini hanya menyampaikan informasi. Status resmi tetap mengikuti data pada menu terkait.</p>
    </Drawer>
  );
}
