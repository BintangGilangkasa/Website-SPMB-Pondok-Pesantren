# Catatan untuk memahami alur sistem halaman

> Gunakan catatan ini saat meninjau kembali struktur halaman dan pembayaran. Catatan ini merangkum alur kode saat ini; belum mengusulkan perubahan arsitektur.

## Peta singkat

```text
src/main.jsx
  → BrowserRouter + AuthProvider
  → src/routes/AppRouter.jsx
  → ProtectedRoute sesuai role
  → Layout role dengan Outlet
  → halaman yang dituju
```

## 1. Mulai dari aplikasi dan sesi akun

- `src/main.jsx`: memasang React, router, dan `AuthProvider`.
- `src/context/AuthContext.jsx`: membaca sesi user dari `localStorage`; login dan logout memperbarui sesi.
- `src/routes/ProtectedRoute.jsx`: menjaga halaman berdasarkan role dan mengarahkan user yang belum masuk ke halaman login.

Yang perlu dicek: bentuk data `user` saat login, terutama `role`, `tenant` / `tenantId`, dan identitas yang dipakai untuk menentukan wali.

## 2. Cara rute memilih halaman

Semua rute utama didefinisikan di `src/routes/AppRouter.jsx`.

- Wali santri memakai rute dinamis `:section`. Contoh: `/wali-santri/tagihan-pembayaran`.
- Admin Institusi memakai rute eksplisit, seperti `/admin-institusi/pembayaran`.
- Super Admin memakai rute eksplisit, seperti `/super-admin/transactions`.
- `RouteTitleManager` di file yang sama mengatur judul tab browser. Ini berbeda dari judul yang terlihat di dalam halaman.

Yang perlu dicek: apakah rute wali ingin tetap memakai satu dispatcher `PortalSectionPage`, atau setiap halaman wali akan didaftarkan langsung seperti rute Admin dan Super Admin.

## 3. Layout, menu, dan isi halaman

- `src/layouts/PortalLayout.jsx` mempertahankan navbar dan sidebar, lalu menampilkan isi di area konten.
- `WaliSantriLayout`, `AdminInstitusiLayout`, dan `SuperAdminLayout` memilih navbar serta sidebar sesuai role, lalu mengisi `Outlet`.
- Menu wali di `src/layouts/wali-santri/Sidebar.jsx` mengarah ke URL berdasarkan `slug`.
- `src/pages/wali-santri/PortalSectionPage.jsx` membaca nilai `:section`. Beranda, Pendaftaran, dan Tagihan diarahkan ke komponen khusus; beberapa bagian lain masih memakai konten placeholder dari `sectionContent`.

## 4. Asal header visual halaman

- `src/components/santri/PortalPageHeading.jsx` menerima `title` dan `description`, lalu menampilkannya. Komponen ini tidak mencari judul berdasarkan URL.
- Halaman khusus Wali Santri memanggil `PortalPageHeading` dari komponennya sendiri. Placeholder wali mengambil judul dan deskripsi dari `sectionContent` di `PortalSectionPage.jsx`.
- Operasional Admin Institusi memakai `ModuleHeader` dari `src/components/admin-institusi/WorkspaceComponents.jsx`; komponen itu membungkus `PageHeader` umum.
- Halaman Super Admin umumnya memanggil `PageHeader` langsung dari `src/components/ui/PageHeader.jsx`.
- `CmsLandingPage.jsx` Admin Institusi memiliki judul `<h1>` tersendiri.

Yang perlu dicek: apakah semua role perlu satu pola header visual bersama, atau setiap domain boleh memiliki variasi yang sesuai kebutuhan halamannya.

## 5. Alur data tagihan dan pembayaran wali

1. `PendaftaranPage.jsx` membentuk scope dari tenant dan identitas wali.
2. Saat pengajuan dikirim, `submitPortalApplication` di `src/services/santriPortalService.js` membuat tagihan jika biaya pendaftaran sudah tersedia.
3. Data workspace disimpan lokal per tenant melalui `src/services/admissionWorkspaceService.js` dengan key `spmb-admission-workspace:<tenant>`.
4. `TagihanPembayaran.jsx` hanya menampilkan invoice yang terhubung ke pengajuan dengan tenant dan wali yang cocok dengan sesi aktif.
5. Pilihan metode memakai `ACTIVE_PAYMENT_METHODS` di `src/data/santriPortalData.js`. Saat ini yang aktif hanya Transfer bank.
6. Bukti pembayaran disimpan di IndexedDB browser melalui `src/services/santriFileService.js`; metadata bukti dan status transaksi dicatat pada workspace.
7. Admin memverifikasi transaksi dari `PembayaranPlatform.jsx`. Verifikasi manual mengubah status invoice menjadi `Lunas`.
8. Laporan pembayaran wali dibuat dari invoice yang sama dan dapat dicetak atau diekspor sebagai CSV.

Yang perlu dicek:

- Apakah biaya pendaftaran sudah diisi pada konfigurasi landing page dan bagaimana tanggal jatuh tempo ditentukan?
- Di mana rekening resmi akan dikonfigurasi sebelum Transfer bank digunakan untuk pembayaran nyata?
- Apakah alur tetap manual, atau nanti memakai payment gateway dan status konfirmasi provider?
- Apakah penyimpanan workspace browser hanya untuk prototipe, atau akan diganti dengan API backend?
- Apakah bukti pembayaran perlu diunggah ke server agar dapat diverifikasi dari perangkat lain?

## 6. Batas simulasi saat ini

- Contoh invoice awal di `src/data/admissionWorkspace.js` tidak otomatis terlihat di portal wali karena data contoh tersebut tidak terhubung ke identitas wali.
- Halaman hanya menampilkan data untuk pengajuan milik wali yang sedang masuk.
- Workspace dan berkas bukti disimpan pada browser. Browser atau profil berbeda tidak berbagi data lokal tersebut.
- Transfer bank memberi alur unggah bukti dan verifikasi manual. Belum ada nomor rekening resmi yang dikonfigurasi atau koneksi payment gateway.

## 7. Seleksi & pengumuman di portal wali

- Rute menu: `/wali-santri/seleksi-pengumuman`, dipilih melalui `PortalSectionPage.jsx`.
- Komponen halaman: `src/pages/wali-santri/seleksiPengumuman/SeleksiPengumumanPage.jsx`.
- Komponen tampilan dipisah di folder `src/pages/wali-santri/seleksiPengumuman/components/`: ringkasan, pemilih calon santri, tab, timeline, hasil, jadwal, dan pengumuman. Halaman utama mengatur state dan memilih data untuk komponen tersebut.
- Halaman mengambil fixture dari `initialAdmissionWorkspace` untuk pratinjau lokal. Tidak ada request ke backend dan data fixture belum dibatasi berdasarkan identitas wali.
- Pemilih calon santri menyaring tampilan berdasarkan nomor pengajuan. Ringkasan menunjukkan pengajuan terverifikasi, jadwal pada jalur penerimaan, dan hasil yang sudah diumumkan.
- Tab **Hasil seleksi** menampilkan tahapan pengajuan, keputusan yang sudah dipublikasikan, nilai jika tersedia pada hasil terbit, dan tautan ke daftar ulang untuk keputusan diterima. Keputusan draft tidak ditampilkan.
- Tab **Jadwal seleksi** mencocokkan jadwal ke `offering` pada pengajuan. Setiap jadwal menampilkan nama kegiatan, tanggal, waktu, lokasi, dan penanda wajib atau opsional.
- Tab **Pengumuman** menampilkan riwayat publikasi yang terkait dengan nomor pengajuan aktif. Jika hasil belum terbit atau jadwal kosong, halaman menampilkan keadaan kosong dengan penjelasan.
- Tombol **Cetak hasil** memanggil dialog cetak browser. Halaman tidak membuat surat keputusan resmi atau nomor surat.

### Alur hasil seleksi

1. Admin menyelesaikan verifikasi administrasi pada pengajuan.
2. Jadwal yang diterbitkan muncul kepada wali dengan jalur `offering` yang cocok.
3. Admin mengisi keputusan dan menerbitkannya dari modul Seleksi & Hasil.
4. Portal wali hanya menampilkan keputusan setelah `results[applicationId].published` bernilai `true`.
5. Jika keputusan **Diterima**, wali dapat membuka halaman Daftar Ulang. Jika hasil belum diterbitkan, portal menampilkan status menunggu tanpa nilai atau keputusan draft.

## 8. Daftar ulang di portal wali

- Rute menu: `/wali-santri/daftar-ulang`, dipilih melalui `PortalSectionPage.jsx`.
- Komponen halaman: `src/pages/wali-santri/daftarUlang/DaftarUlangPage.jsx`.
- Halaman hanya menyusun data fixture untuk pengajuan dengan keputusan **Diterima** yang sudah diterbitkan.
- Wali memilih calon santri, melihat konteks pengajuan, status proses, tenggat, dan empat tahap: hasil diterima, pembayaran, kelengkapan dokumen, serta pemeriksaan pesantren.
- Status dan nominal tagihan daftar ulang dibaca dari invoice dengan `applicationId` yang sama dan tipe **Biaya daftar ulang**. Modul wali tidak mengubah status pembayaran.
- Persyaratan saat ini mengikuti `RE_REGISTRATION_DOCUMENTS`: surat pernyataan dan bukti kesehatan. Pilihan berkas menerima PDF, JPG, atau PNG dengan batas 5 MB.
- Pada prototipe ini, pemilih berkas hanya menyimpan nama berkas di state halaman. Tombol kirim mengubah tampilan ke **Dalam Verifikasi** selama halaman masih terbuka; file tidak diunggah, tidak disimpan, dan tidak diteruskan ke admin.
- Status **Dalam Verifikasi** dan **Selesai** bersifat baca saja bagi wali. Catatan koreksi dari workspace ditampilkan di bagian persyaratan.
- Jika belum ada hasil diterima yang dipublikasikan, halaman menampilkan penjelasan dan tautan kembali ke hasil seleksi.

### Alur daftar ulang

1. Publikasi hasil **Diterima** membuat peserta memenuhi syarat daftar ulang. Modul seleksi admin menyiapkan record awal daftar ulang.
2. Wali membuka record berdasarkan calon santri dan memeriksa tagihan, status pembayaran, daftar persyaratan, serta tenggat.
3. Wali memilih seluruh berkas wajib. Tombol kirim aktif setelah setiap persyaratan sudah tercatat lengkap atau memiliki berkas pada simulasi.
4. Setelah tombol kirim ditekan, prototipe menandai berkas **Menunggu pemeriksaan** dan status proses **Dalam Verifikasi** pada tampilan saat ini.
5. Admin memeriksa dokumen dan status tagihan pada modul terkait. Admin dapat meminta koreksi atau menyelesaikan daftar ulang setelah persyaratan terpenuhi.
6. Portal wali menampilkan status dan catatan hasil pemeriksaan setelah integrasi data nyata dibuat.

### Batas prototipe dua halaman

- Fixture menampilkan beberapa calon santri contoh karena data awal belum terhubung ke identitas akun demo wali.
- Filter anak dan pembacaan hasil menggunakan data pada `initialAdmissionWorkspace`, bukan otorisasi data wali. Backend perlu memvalidasi kepemilikan pengajuan sebelum dipakai pada sistem nyata.
- Nama berkas dan status pengiriman daftar ulang hanya hidup di state React. Muat ulang halaman akan mengembalikan tampilan ke fixture awal.
- Dialog cetak memakai fasilitas browser dan tidak menghasilkan dokumen legal yang ditandatangani.

## 9. Kotak masuk notifikasi Wali Santri

- Rute menu: `/wali-santri/notifikasi`, dirender khusus oleh `PortalSectionPage.jsx`.
- Komponen halaman: `src/pages/wali-santri/notifikasi/NotifikasiPage.jsx`. Tampilan dibagi ke `components/NotificationSummary`, `NotificationFilters`, `NotificationList`, `NotificationCard`, dan `NotificationDetailDrawer`.
- Fixture demo berada di `src/data/portalNotificationSamples.js`; ringkasan pesantren dan periode mengikuti `landingPageData`.
- Wali dapat menyaring semua pesan, pesan belum dibaca, pesan sudah dibaca, memilih calon santri, mencari judul/isi/kategori/nomor pengajuan, membuka detail, menandai satu pesan atau semua pesan sebagai dibaca, dan menampilkan pesan yang lebih lama.
- Membuka detail menandai pesan sudah dibaca. Tombol pada drawer membuka menu terkait atau mengubah status baca.
- Data pesan dan status baca hanya berada pada state halaman. Perubahan tidak disimpan setelah halaman dimuat ulang dan tidak dikirim ke backend.

## Daftar cek saat meninjau ulang

- [ ] Samakan atau pertahankan pola rute dinamis Wali dan rute eksplisit Admin / Super Admin.
- [ ] Tentukan konsistensi header visual untuk tiap role dan halaman khusus.
- [ ] Telusuri bagaimana tenant dan identitas wali dibentuk saat login.
- [ ] Pastikan sumber biaya dan tanggal jatuh tempo tagihan.
- [ ] Tentukan cara simulasi tagihan demo agar jelas terpisah dari tagihan nyata.
- [ ] Rencanakan perpindahan dari penyimpanan browser ke API dan gateway jika fitur pembayaran nyata akan diaktifkan.
