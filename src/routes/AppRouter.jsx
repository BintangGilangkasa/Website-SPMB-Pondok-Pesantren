import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Layouts & Guards
import WaliSantriLayout from '@/layouts/wali-santri/WaliSantriLayout';
import PortalSectionPage from '@/pages/wali-santri/PortalSectionPage';
import NotFoundPage from '@/pages/not-found';
import AdminInstitusiLayout from '../layouts/admin-institusi/AdminInstitusiLayout';
import SuperAdminLayout from '../layouts/super-admin/SuperAdminLayout';
import ProtectedRoute from './ProtectedRoute';
import GuestRoute from './GuestRoute';

// 1. Public Landing Page
import LandingPage from '../pages/public/LandingPage';

// 2. Auth Pages (3 Pintu Masuk Terpisah)
import LoginAdmin from '../pages/admin-institusi/auth/LoginAdmin';
import LoginSuperAdmin from '../pages/super-admin/auth/LoginSuperAdmin';
import ResetPasswordSuperAdmin from '../pages/super-admin/auth/ResetPasswordSuperAdmin';
import LoginWaliSantri from '../pages/wali-santri/LoginWaliSantri';

// 3. Pages Admin Institusi
import DashboardAdminInstitusi from '../pages/admin-institusi/Operasional/DashboardAdminInstitusi';
import PendaftarPlatform from '../pages/admin-institusi/Operasional/PendaftarPlatform';
import SeleksiHasil from '../pages/admin-institusi/Operasional/SeleksiHasil';
import PembayaranPlatform from '../pages/admin-institusi/Operasional/PembayaranPlatform';
import DaftarUlang from '../pages/admin-institusi/Operasional/DaftarUlang';
import Laporan from '../pages/admin-institusi/Operasional/Laporan';
import CmsLandingPage from '../pages/admin-institusi/konfiguration/CmsLandingPage';

// 4. Pages Super Admin TKI
import DashboardPlatform from '../pages/super-admin/dashboard/DashboardPlatform';
import TenantManagement from '../pages/super-admin/tenant/TenantManagement';
import TambahTenant from '../pages/super-admin/tenant/TambahTenant';
import UsersAndAccess from '../pages/super-admin/users-access/UsersAndAccess';
import TransactionsMonitoring from '../pages/super-admin/transactions/TransactionsMonitoring';
import PlatformSettings from '../pages/super-admin/platform-settings/PlatformSettings';

// Peta Judul Halaman Lengkap sesuai Routes
const ROUTE_TITLES = {
  // Public
  '/landing-page': 'Penerimaan Santri Baru | SPMB Pesantren',

  // Wali Santri
  '/wali-santri/login': 'Masuk Wali Santri | Portal Santri',
  '/wali-santri/beranda': 'Beranda Pendaftaran | Portal Santri',
  '/wali-santri/pendaftaran': 'Pendaftaran Santri | Portal Santri',
  '/wali-santri/tagihan-pembayaran': 'Tagihan & Pembayaran | Portal Santri',
  '/wali-santri/seleksi-pengumuman': 'Seleksi & Pengumuman | Portal Santri',
  '/wali-santri/daftar-ulang': 'Daftar Ulang | Portal Santri',
  '/wali-santri/notifikasi': 'Notifikasi | Portal Santri',
  '/wali-santri/akun-bantuan': 'Akun & Bantuan | Portal Santri',

  // Admin Institusi
  '/admin-institusi/login': 'Masuk Admin | Admin Institusi',
  '/admin-institusi/dashboard': 'Dashboard Admin   | Admin Institusi',
  '/admin-institusi/pendaftar': 'Data Pendaftar | Admin Institusi',
  '/admin-institusi/seleksi-hasil': 'Seleksi & Hasil | Admin Institusi',
  '/admin-institusi/pembayaran': 'Kelola Pembayaran | Admin Institusi',
  '/admin-institusi/daftar-ulang': 'Daftar Ulang | Admin Institusi',
  '/admin-institusi/laporan': 'Laporan SPMB | Admin Institusi',
  '/admin-institusi/landing-page': 'Landing Page & CMS | Admin Institusi',

  // Super Admin TKI
  '/super-admin/login': 'Masuk Super Admin | Super Admin TKI',
  '/super-admin/reset-password': 'Atur Ulang Sandi | Super Admin TKI',
  '/super-admin/dashboard': 'Dashboard Platform | Super Admin TKI',
  '/super-admin/tenant': 'Manajemen Tenant | Super Admin TKI',
  '/super-admin/tenant/tambah': 'Tambah Tenant | Super Admin TKI',
  '/super-admin/users-access': 'Pengguna & Hak Akses | Super Admin TKI',
  '/super-admin/transactions': 'Pengawasan Transaksi | Super Admin TKI',
  '/super-admin/platform-settings': 'Pengaturan Platform | Super Admin TKI',
};

function RouteTitleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || 'SPMB Pesantren Terpadu';
  }, [pathname]);

  return null;
}

export default function AppRoutes() {
  const appMode = import.meta.env.MODE;

  const getDefaultRoute = () => {
    switch (appMode) {
      case 'santri':
        return '/wali-santri/login'; // Sudah disesuaikan dengan rute LoginWaliSantri
      case 'admin':
        return '/admin-institusi/login';
      case 'superadmin':
        return '/super-admin/login';
      case 'landing':
      default:
        return '/landing-page';
    }
  };

  return (
    <>
      <RouteTitleManager />
      <Routes>
        {/* Redirect Root sesuai port localhost yang dijalankan */}
        <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />

        {/* 1. LANDING PAGE PUBLIK (localhost:5173) */}
        <Route path="/landing-page" element={<LandingPage />} />

        {/* 2. WALI SANTRI (localhost:5174) */}
        <Route element={<GuestRoute />}>
          <Route path="/wali-santri/login" element={<LoginWaliSantri />} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['wali_santri']} loginPath="/wali-santri/login" />}>
          <Route path="/wali-santri" element={<WaliSantriLayout />}>
            <Route index element={<Navigate to="/wali-santri/beranda" replace />} />
            <Route path=":section" element={<PortalSectionPage />} />
          </Route>
        </Route>

        {/* 3. ADMIN INSTITUSI / BACK OFFICE (localhost:5175) */}
        <Route element={<GuestRoute />}>
          <Route path="/admin-institusi/login" element={<LoginAdmin />} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['admin_institusi']} loginPath="/admin-institusi/login" />}>
          <Route path="/admin-institusi" element={<AdminInstitusiLayout />}>
            <Route index element={<Navigate to="/admin-institusi/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardAdminInstitusi />} />
            <Route path="pendaftar" element={<PendaftarPlatform />} />
            <Route path="seleksi-hasil" element={<SeleksiHasil />} />
            <Route path="pembayaran" element={<PembayaranPlatform />} />
            <Route path="daftar-ulang" element={<DaftarUlang />} />
            <Route path="laporan" element={<Laporan />} />
            <Route path="landing-page" element={<CmsLandingPage />} />
          </Route>
        </Route>

        {/* 4. SUPER ADMIN TKI (localhost:5176) */}
        <Route element={<GuestRoute />}>
          <Route path="/super-admin/login" element={<LoginSuperAdmin />} />
        </Route>
        <Route path="/super-admin/reset-password" element={<ResetPasswordSuperAdmin />} />
        <Route element={<ProtectedRoute allowedRoles={['super_admin']} loginPath="/super-admin/login" />}>
          <Route path="/super-admin" element={<SuperAdminLayout />}>
            <Route index element={<Navigate to="/super-admin/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPlatform />} />
            <Route path="tenant" element={<TenantManagement />} />
            <Route path="tenant/tambah" element={<TambahTenant />} />
            <Route path="users-access" element={<UsersAndAccess />} />
            <Route path="transactions" element={<TransactionsMonitoring />} />
            <Route path="platform-settings" element={<PlatformSettings />} />
          </Route>
        </Route>

        {/* 5. HALAMAN TIDAK DITEMUKAN */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
