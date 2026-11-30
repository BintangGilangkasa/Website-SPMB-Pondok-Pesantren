# Kontrak API landing page

Dokumen ini menyiapkan batas integrasi frontend untuk backend yang akan dibuat. Path endpoint terpusat di `src/services/landingPageService.js` agar mudah disesuaikan bila backend memakai route berbeda.

Set nilai `VITE_API_BASE_URL` di `.env` ke origin API, tanpa slash di akhir. Tanpa nilai tersebut, editor menyimpan draft, versi terbit lokal, dan status website di browser yang sama. Mode lokal hanya untuk pratinjau; perubahan belum dapat diakses pengguna dari perangkat lain.

Service mengirim token sebagai `Authorization: Bearer <token>` dari `localStorage.token` untuk endpoint admin. Sesuaikan hanya `src/services/landingPageService.js` jika backend memakai mekanisme sesi atau token yang berbeda.

## Endpoint

| Method | Path | Akses | Kegunaan |
| --- | --- | --- | --- |
| `GET` | `/api/public/landing-page` | Publik | Membaca versi terbit untuk domain/tenant aktif; `data` berisi `{ "isPublished": true, "content": { ...landingPageData } }`. Saat website nonaktif, balas `{ "isPublished": false }` tanpa konten draft. |
| `GET` | `/api/admin/landing-page/draft` | Admin institusi | Membaca draft landing page; `data` berisi `{ "content": { ... }, "status": "draft" }`. |
| `GET` | `/api/admin/landing-page/status` | Admin institusi | Membaca `{ "isPublished": true, "hasPublishedVersion": true, "publishedAt": "..." }` untuk tenant pada sesi admin. |
| `PATCH` | `/api/admin/landing-page/status` | Admin institusi | Mengaktifkan atau menonaktifkan website; body berisi `{ "isPublished": true }`. Versi terbit dan draft tetap disimpan saat status dimatikan. |
| `POST` | `/api/admin/landing-page/media` | Admin institusi | Mengunggah foto profil sebagai `multipart/form-data`, field `file`; `data` berisi URL media. |
| `PATCH` | `/api/admin/landing-page/draft/about` | Admin institusi | Menyimpan perubahan section profil tanpa menimpa section lain; body berisi objek `about`. |
| `PATCH` | `/api/admin/landing-page/draft` | Admin institusi | Menyimpan seluruh konten draft secara atomik; body berisi `{ "content": { ...landingPageData } }`. Endpoint ini dipakai editor semua section. |
| `POST` | `/api/admin/landing-page/publish` | Admin institusi | Menerbitkan draft aktif, mengaktifkan website, dan memperbarui versi publik; `data` dapat berisi status dan waktu publikasi. |

Respons sukses dapat memakai pembungkus `{ "data": ... }`. Respons error sebaiknya memakai `{ "message": "..." }`; frontend menampilkan pesan itu sebagai status.

## Bentuk konten

Endpoint publik mengembalikan `isPublished` dan `content` yang kompatibel dengan `landingPageData.js`. Bagian `features` menentukan bagian yang ditampilkan ke pengunjung, dengan nilai boolean untuk `about`, `educationList`, `offerings`, `registration`, `requirements`, `environments`, `faqs`, dan `contact`. Bagian `about` menggunakan bentuk berikut:

```json
{
  "badge": "PROFIL PESANTREN",
  "title": "Pesantren Modern Al-Hikmah",
  "description": "Deskripsi profil pesantren",
  "imageUrl": "https://media.example.org/tenant/profil.webp",
  "imageAlt": "Gedung utama Pesantren Modern Al-Hikmah",
  "imageCaption": "Gedung utama pesantren"
}
```

Upload media mengembalikan URL stabil, misalnya `{ "data": { "url": "https://media.example.org/tenant/profil.webp" } }`. Frontend mengirim `imageUrl`, `imageAlt`, dan `imageCaption` saat menyimpan profil.

Editor backoffice menyimpan seluruh section melalui endpoint draft penuh. Backend perlu melakukan validasi tiap section dan menyimpan draft secara atomik agar perubahan satu bagian tidak menghapus bagian lain. Draft lokal di browser hanya untuk pratinjau. Versi terbit dan status lokal dibaca oleh halaman publik pada browser yang sama; endpoint API diperlukan agar hasil publikasi dan sakelar website berlaku lintas pengguna.

## Tanggung jawab backend

- Validasi tipe gambar JPEG, PNG, atau WebP serta batas ukuran 5 MB; jangan mengandalkan validasi browser saja.
- Simpan file di media/object storage dan simpan URL serta metadata di database.
- Ambil tenant dari sesi/token admin di server. Jangan mempercayai `tenantId` yang dikirim browser.
- Batasi upload, simpan draft, dan publikasi ke pengguna berwenang; endpoint publik hanya membaca versi terbit.
- Batasi perubahan status publikasi ke admin tenant aktif. Saat `isPublished` false, endpoint publik tidak boleh mengirim konten draft.
- Terapkan `features` pada konten yang dipublikasikan dan pertahankan setiap sakelar saat draft disimpan.
- Pertahankan draft dan versi terbit terpisah agar perubahan bisa dipratinjau sebelum publikasi.
- Bersihkan file media yang sudah tidak dipakai melalui kebijakan backend.
