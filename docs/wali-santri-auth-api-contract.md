# Kontrak API login Wali Santri

Frontend mengirim kredensial wali ke endpoint berikut:

```http
POST /api/auth/wali-santri/login
Content-Type: application/json
Accept: application/json
```

Request body:

```json
{
  "email": "wali@example.com",
  "password": "kata-sandi",
  "tenantId": "tenant-001"
}
```

`tenantId` disertakan jika wali membuka login dari website institusi yang meneruskan ID tenant. Backend dapat menggunakan domain atau konfigurasi tenant sendiri ketika nilai tersebut tidak dikirim.

Respons sukses harus mengembalikan token sesi dan identitas dengan role tepat `wali_santri`. Kedua bentuk token berikut diterima frontend (`token` atau `accessToken`):

```json
{
  "data": {
    "user": {
      "id": "user-001",
      "name": "Nama Wali",
      "email": "wali@example.com",
      "role": "wali_santri",
      "tenantId": "tenant-001"
    },
    "token": "access-token"
  }
}
```

Frontend juga menerima properti `account` sebagai pengganti `user`, dan `accessToken` sebagai pengganti `token`. Respons non-2xx dapat menyertakan pesan yang aman ditampilkan pada form melalui properti `message`.

Atur `VITE_API_BASE_URL` pada environment frontend ke alamat backend. Tanpa base URL tersebut, halaman login tetap dapat dibuka tetapi tidak membuat sesi lokal atau menerima login contoh.