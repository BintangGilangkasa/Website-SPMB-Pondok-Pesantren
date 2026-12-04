# Kontrak API login Wali Santri

Kontrak integrasi untuk nanti: endpoint berikut menerima kredensial wali. Frontend saat ini belum mengirim kredensial ke backend.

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

Kontrak ini hanya menjadi referensi integrasi untuk nanti. Saat ini login wali santri berjalan dalam mode simulasi lokal dan tidak mengirim kredensial ke backend.
