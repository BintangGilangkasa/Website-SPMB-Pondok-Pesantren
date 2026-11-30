# Komponen

- `ui/` berisi komponen antarmuka yang dapat dipakai ulang.
- `auth/` berisi komponen antarmuka autentikasi bersama.
- `landing-page/`, `admin-institusi/`, dan `super-admin/` berisi komponen khusus fitur atau portal.
- Kerangka halaman dan navigasi berada di `src/layouts/`, di luar folder komponen.
- Halaman rute berada di `src/pages/` dan merangkai komponen sesuai fitur.

Gunakan alias `@/` untuk impor dari `src`. Tambahkan ekspor ke `index.js` terdekat bila folder tersebut menyediakan komponen untuk dipakai dari luar.
