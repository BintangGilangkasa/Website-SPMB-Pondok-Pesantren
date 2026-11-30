import { Bell, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Profile } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';

const pageTitles = {
  beranda: 'Beranda',
  pendaftaran: 'Pendaftaran',
  'tagihan-pembayaran': 'Tagihan & Pembayaran',
  'seleksi-pengumuman': 'Seleksi & Pengumuman',
  'daftar-ulang': 'Daftar Ulang',
  notifikasi: 'Notifikasi',
  'akun-bantuan': 'Akun & Bantuan',
};

export default function Navbar({ onToggleSidebar, isSidebarOpen = false }) {
  const location = useLocation();
  const { user } = useAuth();
  const section = location.pathname.split('/').filter(Boolean).at(-1) || 'beranda';
  const pageTitle = pageTitles[section] || 'Portal Wali Santri';

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-border-super-admin bg-surface-super-admin px-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Tutup navigasi' : 'Buka navigasi'}
          aria-expanded={isSidebarOpen}
          aria-controls="wali-santri-sidebar"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-super-admin transition-colors hover:bg-surface-accent-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri lg:hidden"
        >
          {isSidebarOpen
            ? <X className="h-5 w-5" aria-hidden="true" />
            : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
        <div className="min-w-0">
          <p className="hidden text-[11px] font-semibold text-muted-super-admin sm:block">Portal wali santri</p>
          <h1 className="truncate text-sm font-bold text-ink-super-admin sm:mt-0.5 sm:text-base">{pageTitle}</h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        <Link
          to="/wali-santri/notifikasi"
          aria-label="Buka notifikasi"
          title="Notifikasi"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted-super-admin transition-colors hover:bg-surface-accent-super-admin hover:text-ink-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri"
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
        </Link>
        <div className="border-l border-border-super-admin pl-2 sm:pl-3">
          <Profile
            name={user?.name || 'Wali Santri'}
            description={user?.email || 'Akun wali santri'}
            className="gap-2"
            avatarClassName="h-9 w-9 rounded-full border border-border-super-admin bg-surface-accent-super-admin text-primary-portal-santri"
            detailsClassName="hidden min-w-0 flex-col leading-tight sm:flex"
            nameClassName="max-w-36 text-xs font-semibold text-ink-super-admin"
            descriptionClassName="mt-0.5 max-w-36 text-[11px] text-muted-super-admin"
          />
        </div>
      </div>
    </header>
  );
}
