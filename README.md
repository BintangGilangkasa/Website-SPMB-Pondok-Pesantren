# Struktur Folder

```text
src/
  assets/       ikon dan berkas statis
  components/   komponen UI bersama dan komponen fitur
  context/      context dan provider aplikasi
  data/         data awal dan skema
  hooks/        hook React bersama (useAuth, useAdmissionWorkspace)
  layouts/      kerangka halaman dan navigasi portal
  pages/        halaman yang digunakan oleh rute
  routes/       peta URL dan penjaga akses
  services/     akses API dan penyimpanan data
  utils/        fungsi bantu umum
```

## Alur Debugging

- **Login atau sesi:** `main.jsx` → `context/AuthContext.jsx` → `hooks/useAuth.js`.
- **Akses URL:** `routes/AppRouter.jsx` → `routes/ProtectedRoute.jsx` atau `routes/GuestRoute.jsx` → `layouts/` → `pages/`.
- **Fitur tertentu:** cari halaman di `pages/`, lalu ikuti komponen, hook, dan service yang diimpor halaman itu.
- **Workspace pendaftaran:** `hooks/useAdmissionWorkspace.js` → `services/admissionWorkspaceService.js`.

Gunakan alias `@/` untuk impor dari dalam `src`, misalnya `@/hooks/useAuth`.

## Portal Wali Santri

- `layouts/SantriPortalLayout.jsx` menyediakan navigasi portal; nama pesantren dan periode mengikuti Landing Page yang diterbitkan.
- `context/SantriPortalContext.jsx` membatasi data anak, pengajuan, tagihan, dan notifikasi ke tenant serta akun wali yang sedang masuk.
- `pages/santri/` berisi halaman per fitur; komponen bersama portal berada di `components/santri/`.
- `services/santriPortalService.js` memuat aturan draft, pengiriman, pembayaran, daftar ulang, dan notifikasi. `services/santriFileService.js` menangani berkas.
- Tenant diambil dari `tenantId` respons Landing Page bila tersedia. Untuk konfigurasi portal tunggal, atur `VITE_TENANT_ID`; tanpa nilai itu aplikasi memakai tenant demo `al-falah`. Portal tidak menyediakan pemilih tenant.
- Mode saat ini menyimpan workspace di browser (`localStorage`) dan berkas di `IndexedDB`. Otorisasi tenant/wali serta verifikasi pembayaran tetap harus diterapkan pada API sebelum dipakai untuk data produksi.