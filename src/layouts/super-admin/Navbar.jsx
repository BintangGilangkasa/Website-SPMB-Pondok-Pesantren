import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, ModalConfirm, Profile } from '@/components/ui';
import { Menu, Bell, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function Navbar({ onToggleSidebar }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Tutup dropdown saat klik di luar area profil
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleConfirmLogout = () => {
    setIsLogoutModalOpen(false);
    setIsDropdownOpen(false);
    logout();
    navigate('/super-admin/login');
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border-super-admin bg-surface-super-admin px-4 py-2.5 shadow-xs sm:px-6">
        {/* Sisi Kiri: Hamburger Button (Mobile) */}
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={onToggleSidebar}
            className="p-2 lg:hidden"
            aria-label="Toggle Navigation"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>

        {/* Sisi Kanan: Status Notifikasi & Profile Dropdown */}
        <div className="flex items-center gap-3">
          {/* Button Alert Notifikasi */}
          <button
            type="button"
            className="relative rounded-full border border-transparent p-2 text-muted-super-admin transition-colors hover:border-border-super-admin hover:bg-surface-accent-super-admin hover:text-ink-super-admin"
            title="Status Layanan Integrasi"
          >
            <Bell className="h-5 w-5" />
          </button>

          {/* Profil Dropdown Container */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-transparent p-1 transition-colors hover:border-border-super-admin hover:bg-surface-accent-super-admin focus:outline-none"
            >
              <Profile
                name={user?.name || 'Super Admin TKI'}
                description={user?.email || 'Super Admin TKI'}
                className="gap-2"
                avatarClassName="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-super-admin font-sans text-xs font-bold text-sidebar-foreground-super-admin shadow-xs"
                detailsClassName="hidden text-left leading-none sm:flex sm:flex-col"
                nameClassName="text-xs font-bold text-ink-super-admin"
                descriptionClassName="mt-0.5 text-[10px] text-muted-super-admin"
              />

              <span
                className={`text-[10px] text-muted-super-admin transition-transform duration-200 ${
                  isDropdownOpen ? 'rotate-180' : ''
                }`}
              >
                ▼
              </span>
            </button>

            {/* Menu Dropdown Melayang */}
            {isDropdownOpen && (
              <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-border-super-admin bg-surface-super-admin py-2 shadow-lg">
                <Profile
                  name={user?.name || 'Super Admin TKI'}
                  description={user?.email || 'Super Admin TKI'}
                  showAvatar={false}
                  className="mb-1 border-b border-border-super-admin px-4 py-2"
                  nameClassName="font-sans text-xs font-semibold text-ink-super-admin"
                  descriptionClassName="text-[10px] text-muted-super-admin"
                />

                <div className="space-y-0.5 px-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      navigate('/super-admin/platform-settings');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-ink-super-admin transition-colors hover:bg-surface-accent-super-admin"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    <span>Pengaturan Platform</span>
                  </button>

                  <div className="my-1 border-t border-border-super-admin" />

                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      setIsLogoutModalOpen(true);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-error-foreground transition-colors hover:bg-error-surface"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Keluar / Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Modal Konfirmasi Logout diletakkan di luar dropdownRef */}
      <ModalConfirm
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Konfirmasi Keluar Sesi"
        description="Apakah Anda yakin ingin keluar dari Portal Super Admin TKI?"
        confirmText="Ya, Selesai & Keluar"
        cancelText="Batal"
        variant="danger"
      />
    </>
  );
}
