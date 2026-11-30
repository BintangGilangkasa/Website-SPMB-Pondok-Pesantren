import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Home, LogOut, Newspaper, Settings, Users, Wallet, X, BellCheck } from 'lucide-react';
import { ModalConfirm, Profile } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { landingPageData } from '@/data/landingPageData';
import logo from '../../assets/icons/tki.svg';

const navigationItems = [
  { label: 'Beranda', slug: 'beranda', icon: Home },
  { label: 'Pendaftaran', slug: 'pendaftaran', icon: Users },
  { label: 'Tagihan & Pembayaran', slug: 'tagihan-pembayaran', icon: Wallet },
  { label: 'Seleksi & Pengumuman', slug: 'seleksi-pengumuman', icon: Newspaper },
  { label: 'Daftar Ulang', slug: 'daftar-ulang', icon: CheckCircle2 },
  { label: 'Notifikasi', slug: 'notifikasi', icon: BellCheck },
  { label: 'Akun & Bantuan', slug: 'akun-bantuan', icon: Settings },
];

export default function Sidebar({ isOpen = false, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen, onClose]);

  const handleLogout = () => {
    setIsLogoutModalOpen(false);
    logout();
    navigate('/landing-page', { replace: true });
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Tutup navigasi wali santri"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-overlay-super-admin/50 lg:hidden"
        />
      )}

      <aside
        id="wali-santri-sidebar"
        aria-label="Navigasi wali santri"
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 shrink-0 flex-col border-r border-sidebar-border-super-admin/30 bg-sidebar-deep-super-admin p-4 text-sidebar-foreground-super-admin shadow-xl transition-transform duration-300 ease-in-out motion-reduce:transition-none lg:sticky lg:top-0 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex min-h-16 items-center justify-between border-b border-sidebar-border-super-admin/30 px-2 pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <img src={logo} alt="Logo SPMB" className="h-10 w-10 shrink-0 object-contain" />
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight text-on-emphasis-super-admin">SPMB</p>
              <p className="mt-1 truncate text-[11px] text-sidebar-muted-super-admin">Portal wali santri</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup navigasi"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-sidebar-foreground-super-admin hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Menu utama" className="flex-1 space-y-1 overflow-y-auto py-5">
          {navigationItems.map(({ label, slug, icon: Icon }) => {
            const path = `/wali-santri/${slug}`;
            const active = location.pathname === path;

            return (
              <Link
                key={slug}
                to={path}
                onClick={() => onClose?.()}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${active
                  ? 'bg-white text-sidebar-deep-super-admin'
                  : 'text-sidebar-foreground-super-admin hover:bg-white/10 hover:text-on-emphasis-super-admin'
                  }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 truncate">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-sidebar-border-super-admin/30 pt-4">
          <Profile
            name={user?.name || 'Wali Santri'}
            description={user?.email || 'Akun wali santri'}
            className="gap-3 px-1 py-1.5"
            avatarClassName="h-9 w-9 rounded-full border border-sidebar-active-border-super-admin bg-primary-super-admin text-on-emphasis-super-admin"
            nameClassName="text-xs font-bold text-on-emphasis-super-admin"
            descriptionClassName="text-[11px] text-sidebar-muted-super-admin"
          />
          <button
            type="button"
            onClick={() => setIsLogoutModalOpen(true)}
            className="inline-flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-sidebar-foreground-super-admin transition-colors bg-error-foreground hover:bg-error-hover-super-admin hover:text-on-emphasis-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </aside>

      <ModalConfirm
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
        title="Keluar dari portal?"
        description="Sesi akun wali santri akan diakhiri pada perangkat ini."
        confirmText="Keluar"
        cancelText="Tetap di sini"
        variant="danger"
      />
    </>
  );
}
