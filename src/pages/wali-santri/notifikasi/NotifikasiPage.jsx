import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button, PageHeader } from '@/components/ui';
import { landingPageData } from '@/data/landingPageData';
import { portalNotificationSamples } from '@/data/portalNotificationSamples';
import {
  NotificationDetailDrawer,
  NotificationFilters,
  NotificationList,
  NotificationSummary,
} from './components';

const INITIAL_VISIBLE_COUNT = 5;

export default function NotifikasiPage() {
  const [notifications, setNotifications] = useState(portalNotificationSamples);
  const [activeStatus, setActiveStatus] = useState('all');
  const [selectedChild, setSelectedChild] = useState('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [selectedNotificationId, setSelectedNotificationId] = useState('');

  const childNames = useMemo(
    () => [...new Set(notifications.map((notification) => notification.childName))].sort((left, right) => left.localeCompare(right, 'id-ID')),
    [notifications],
  );
  const applicationCount = new Set(notifications.map((notification) => notification.applicationId)).size;
  const filteredNotifications = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('id-ID');
    return [...notifications]
      .filter((notification) => {
        const matchesStatus = activeStatus === 'all'
          || (activeStatus === 'unread' && !notification.isRead)
          || (activeStatus === 'read' && notification.isRead);
        const matchesChild = selectedChild === 'all' || notification.childName === selectedChild;
        const searchableText = [
          notification.title,
          notification.message,
          notification.childName,
          notification.applicationId,
          notification.category,
        ].join(' ').toLocaleLowerCase('id-ID');
        return matchesStatus && matchesChild && (!normalizedQuery || searchableText.includes(normalizedQuery));
      })
      .sort((left, right) => right.date.localeCompare(left.date));
  }, [activeStatus, notifications, query, selectedChild]);
  const visibleNotifications = filteredNotifications.slice(0, visibleCount);
  const selectedNotification = notifications.find((notification) => notification.id === selectedNotificationId) || null;

  const openNotification = (notification) => {
    setSelectedNotificationId(notification.id);
    setNotifications((current) => current.map((item) => (
      item.id === notification.id ? { ...item, isRead: true } : item
    )));
  };

  const updateFilters = (update) => {
    update();
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  };

  const toggleReadStatus = (notification) => {
    setNotifications((current) => current.map((item) => (
      item.id === notification.id ? { ...item, isRead: !item.isRead } : item
    )));
  };

  const markAllRead = () => {
    setNotifications((current) => current.map((notification) => ({ ...notification, isRead: true })));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-4 pb-10">
      <PageHeader
        variant="portal"
        eyebrow="CP-06 / PORTAL WALI"
        title="Kotak Masuk Notifikasi"
        description="Riwayat pemberitahuan untuk satu pesantren dan akun yang berwenang."
      />

      <NotificationSummary
        institutionName={landingPageData.institution.name}
        period={landingPageData.institution.period}
        applicationCount={applicationCount}
        childCount={childNames.length}
      />

      <NotificationFilters
        activeStatus={activeStatus}
        onStatusChange={(value) => updateFilters(() => setActiveStatus(value))}
        childOptions={childNames}
        selectedChild={selectedChild}
        onChildChange={(value) => updateFilters(() => setSelectedChild(value))}
        query={query}
        onQueryChange={(value) => updateFilters(() => setQuery(value))}
      />

      <NotificationList
        notifications={visibleNotifications}
        hasUnread={notifications.some((notification) => !notification.isRead)}
        onOpen={openNotification}
        onMarkAllRead={markAllRead}
      />

      {filteredNotifications.length > INITIAL_VISIBLE_COUNT && (
        <div className="flex justify-center">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setVisibleCount((current) => (
              current < filteredNotifications.length ? filteredNotifications.length : INITIAL_VISIBLE_COUNT
            ))}
            className="w-full border-landing-border text-landing-ink hover:bg-landing-paper sm:w-auto sm:min-w-48"
          >
            {visibleCount < filteredNotifications.length ? (
              <>Lihat lebih lama <ChevronDown className="h-4 w-4" aria-hidden="true" /></>
            ) : (
              <>Tampilkan lebih sedikit <ChevronUp className="h-4 w-4" aria-hidden="true" /></>
            )}
          </Button>
        </div>
      )}

      <p className="border-t border-landing-border pt-3 text-xs leading-5 text-landing-muted">
        Pesan hanya informasi. Status resmi dibaca dari menu terkait.
      </p>

      <NotificationDetailDrawer
        notification={selectedNotification}
        onClose={() => setSelectedNotificationId('')}
        onToggleRead={toggleReadStatus}
      />
    </div>
  );
}
