
# Kontrak API - Kane Dimsum Stock Management System

Dokumen ini menjelaskan aturan komunikasi antara frontend dan backend Kane Dimsum Stock Management System. Setiap endpoint digunakan untuk menjalankan fungsi tertentu dalam pengelolaan bahan baku, persediaan, transaksi stok, laporan, serta integrasi AI.

## 1. Informasi Umum

| Keterangan | Nilai |
|---|---|
| Base URL Lokal | `http://localhost:3000` |
| API Prefix | `/api` |
| Format Data | JSON |
| Content-Type | `application/json` |
| Autentikasi | JWT melalui HTTP-only Cookie |
| Database | MySQL |

Untuk request yang menggunakan autentikasi, browser harus mengirimkan cookie:

```http
Cookie: kane_admin_token=<JWT_TOKEN>
```

Pada frontend, request perlu menggunakan konfigurasi credentials, misalnya:

```javascript
fetch("http://localhost:3000/api/materials", {
  credentials: "include"
});
```

Untuk request yang menggunakan gambar, gunakan `multipart/form-data`.

## 2. Format Response

### Response Berhasil

Sebagian besar endpoint menggunakan format berikut:

```json
{
  "success": true,
  "message": "Permintaan berhasil diproses.",
  "data": {}
}
```

Field `message` dapat berbeda sesuai proses yang dijalankan. Beberapa endpoint juga mengembalikan data tambahan di luar struktur `data`.

### Response Gagal

```json
{
  "success": false,
  "message": "Permintaan tidak dapat diproses."
}
```

Pada proses validasi tertentu, response dapat menyertakan informasi tambahan berupa daftar kesalahan pada field yang dikirim.

## 3. Autentikasi

| Method | Endpoint | Keterangan | Autentikasi |
|---|---|---|---|
| `POST` | `/api/auth/login` | Login pengguna | Tidak |
| `GET` | `/api/auth/me` | Memeriksa sesi dan informasi pengguna | Ya |
| `POST` | `/api/auth/logout` | Mengakhiri sesi pengguna | Tidak |

### 3.1 Login

`POST /api/auth/login`

Request:

```json
{
  "username": "admin",
  "password": "password_admin"
}
```

Respons `200`:

```json
{
  "success": true,
  "message": "Login berhasil.",
  "data": {
    "id": 1,
    "name": "Administrator Kane Dimsum",
    "username": "admin"
  }
}
```

Backend juga mengirimkan JWT melalui cookie `kane_admin_token` dengan konfigurasi HTTP-only.

Jika username atau password tidak sesuai, backend mengembalikan status `401`.

### 3.2 Memeriksa Sesi Pengguna

`GET /api/auth/me`

Endpoint ini digunakan untuk memastikan token yang tersimpan masih valid dan akun pengguna masih aktif.

Header autentikasi dikirim melalui cookie.

Respons `200`:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Administrator Kane Dimsum",
    "username": "admin"
  }
}
```

### 3.3 Logout

`POST /api/auth/logout`

Endpoint ini menghapus cookie autentikasi dari browser.

Respons `200`:

```json
{
  "success": true,
  "message": "Logout berhasil."
}
```

## 4. Master Bahan Baku

Seluruh endpoint pada bagian ini membutuhkan autentikasi.

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/materials` | Mengambil daftar bahan baku |
| `GET` | `/api/materials/:id` | Mengambil detail bahan baku |
| `POST` | `/api/materials` | Menambahkan bahan baku |
| `PUT` | `/api/materials/:id` | Memperbarui bahan baku |
| `PATCH` | `/api/materials/:id/restore` | Mengaktifkan kembali bahan baku |
| `DELETE` | `/api/materials/:id` | Menonaktifkan bahan baku |
| `DELETE` | `/api/materials/:id/permanent` | Menghapus bahan baku secara permanen |

### 4.1 Mengambil Daftar Bahan Baku

`GET /api/materials`

Query parameter:

| Parameter | Tipe | Keterangan |
|---|---|---|
| `search` | String | Pencarian berdasarkan informasi bahan baku |
| `status` | String | `active`, `inactive`, atau `all` |

Contoh:

```http
GET /api/materials?search=ayam&status=active
```

### 4.2 Menambahkan Bahan Baku

`POST /api/materials`

Request menggunakan `multipart/form-data`.

| Field | Tipe | Ketentuan |
|---|---|---|
| `name` | String | Wajib |
| `category` | String | Wajib |
| `unit` | String | Wajib |
| `minimum_stock` | Number | Wajib, minimal 0 |
| `description` | String | Opsional |
| `image` | File | Opsional, JPG atau PNG, maksimal 3 MB |

Contoh data:

```text
name: Ayam Giling
category: Bahan Utama
unit: kg
minimum_stock: 5
description: Bahan baku utama dimsum
image: ayam.jpg
```

Respons `201`:

```json
{
  "success": true,
  "message": "Bahan baku berhasil ditambahkan.",
  "data": {
    "id": 1,
    "name": "Ayam Giling",
    "category": "Bahan Utama",
    "unit": "kg",
    "minimum_stock": 5,
    "description": "Bahan baku utama dimsum",
    "image": "/uploads/materials/ayam.jpg"
  }
}
```

Nama file gambar yang tersimpan akan dibuat oleh backend, sehingga nama pada response dapat berbeda dari nama file yang diunggah.

### 4.3 Memperbarui Bahan Baku

`PUT /api/materials/:id`

Request menggunakan `multipart/form-data` dengan field yang sama seperti proses penambahan bahan baku.

Jika gambar baru diunggah, backend akan mengganti gambar sebelumnya.

### 4.4 Menonaktifkan Bahan Baku

`DELETE /api/materials/:id`

Proses ini menggunakan mekanisme nonaktif, bukan langsung menghapus data dari database.

### 4.5 Mengaktifkan Kembali Bahan Baku

`PATCH /api/materials/:id/restore`

Digunakan untuk mengaktifkan kembali bahan baku yang sebelumnya dinonaktifkan.

### 4.6 Menghapus Permanen Bahan Baku

`DELETE /api/materials/:id/permanent`

Penghapusan permanen hanya dapat dilakukan apabila bahan baku sudah dinonaktifkan dan belum digunakan dalam transaksi maupun stok opname.

## 5. Persediaan

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/inventory` | Mengambil daftar persediaan |
| `GET` | `/api/inventory/:id` | Mengambil detail persediaan bahan baku |

Contoh:

```http
GET /api/inventory?search=ayam
```

Endpoint ini digunakan untuk memperoleh informasi stok bahan baku berdasarkan data persediaan yang tercatat di database.

## 6. Stok Masuk

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/stock-in` | Mengambil riwayat stok masuk |
| `POST` | `/api/stock-in` | Mencatat transaksi stok masuk |

### 6.1 Mengambil Riwayat Stok Masuk

`GET /api/stock-in`

Query parameter:

| Parameter | Tipe | Keterangan |
|---|---|---|
| `search` | String | Pencarian riwayat stok masuk |

### 6.2 Mencatat Stok Masuk

`POST /api/stock-in`

Request:

```json
{
  "materialId": 1,
  "date": "2026-12-20",
  "quantity": 10,
  "unit": "kg",
  "supplier": "Supplier Bahan Baku",
  "expiryDate": "2027-01-10",
  "notes": "Penerimaan bahan baku"
}
```

| Field | Tipe | Ketentuan |
|---|---|---|
| `materialId` | Integer | ID bahan baku, wajib |
| `date` | String | Tanggal masuk format `YYYY-MM-DD` |
| `quantity` | Number | Jumlah lebih dari 0 |
| `unit` | String | Satuan bahan baku, wajib |
| `supplier` | String | Nama pemasok, wajib |
| `expiryDate` | String | Tanggal kedaluwarsa, wajib |
| `notes` | String | Catatan tambahan, opsional |

Tanggal kedaluwarsa tidak boleh lebih awal daripada tanggal masuk.

Respons `201`:

```json
{
  "success": true,
  "message": "Stok masuk berhasil ditambahkan.",
  "data": {}
}
```

Data pada bagian `data` berisi hasil pencatatan transaksi yang dikembalikan oleh model.

## 7. Stok Keluar

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/stock-out` | Mengambil riwayat stok keluar |
| `GET` | `/api/stock-out/available-batches` | Mengambil batch yang tersedia |
| `GET` | `/api/stock-out/:id` | Mengambil detail transaksi |
| `POST` | `/api/stock-out` | Mencatat stok keluar |

### 7.1 Mengambil Batch yang Tersedia

`GET /api/stock-out/available-batches`

Query parameter:

| Parameter | Tipe | Keterangan |
|---|---|---|
| `materialId` | Integer | ID bahan baku |
| `date` | String | Tanggal transaksi `YYYY-MM-DD` |

Contoh:

```http
GET /api/stock-out/available-batches?materialId=1&date=2026-12-20
```

### 7.2 Mencatat Stok Keluar

`POST /api/stock-out`

Request:

```json
{
  "materialId": 1,
  "date": "2026-12-20",
  "quantity": 2,
  "notes": "Penggunaan untuk produksi",
  "allocationMode": "FIFO",
  "batches": []
}
```

| Field | Tipe | Ketentuan |
|---|---|---|
| `materialId` | Integer | ID bahan baku, wajib |
| `date` | String | Tanggal transaksi |
| `quantity` | Number | Jumlah keluar, lebih dari 0, maksimal 3 angka desimal |
| `notes` | String | Catatan tambahan, opsional |
| `allocationMode` | String | `FIFO` atau `MANUAL` |
| `batches` | Array | Daftar alokasi batch untuk mode manual |

Untuk mode `MANUAL`, data batch wajib diisi.

Contoh alokasi manual:

```json
{
  "materialId": 1,
  "date": "2026-12-20",
  "quantity": 5,
  "notes": "Pengeluaran bahan produksi",
  "allocationMode": "MANUAL",
  "batches": [
    {
      "batchId": 3,
      "quantity": 3
    },
    {
      "batchId": 4,
      "quantity": 2
    }
  ]
}
```

## 8. Stok Opname

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/stock-opname` | Mengambil daftar stok opname |
| `GET` | `/api/stock-opname/:id` | Mengambil detail stok opname |
| `GET` | `/api/stock-opname/:id/available-batches` | Mengambil batch yang tersedia untuk opname |
| `POST` | `/api/stock-opname` | Membuat kegiatan stok opname |
| `PUT` | `/api/stock-opname/:id/details` | Menyimpan hasil pemeriksaan fisik |
| `POST` | `/api/stock-opname/:id/confirm` | Mengonfirmasi stok opname |
| `DELETE` | `/api/stock-opname/:id` | Membatalkan stok opname |

### 8.1 Membuat Stok Opname

`POST /api/stock-opname`

Request:

```json
{
  "date": "2026-12-20",
  "notes": "Pemeriksaan persediaan bahan baku",
  "materialIds": [1, 2, 3]
}
```

Tanggal opname tidak boleh melebihi tanggal hari ini.

### 8.2 Menyimpan Hasil Pemeriksaan

`PUT /api/stock-opname/:id/details`

Request:

```json
{
  "items": [
    {
      "materialId": 1,
      "physicalQuantity": 8,
      "notes": "Hasil penghitungan fisik"
    },
    {
      "materialId": 2,
      "physicalQuantity": 5,
      "notes": ""
    }
  ]
}
```

Field `physicalQuantity` merupakan jumlah bahan baku berdasarkan hasil pemeriksaan fisik.

### 8.3 Mengonfirmasi Stok Opname

`POST /api/stock-opname/:id/confirm`

Request:

```json
{
  "employeeName": "Pegawai Kane Dimsum",
  "batchAllocations": [
    {
      "materialId": 1,
      "batches": [
        {
          "batchId": 3,
          "quantity": 8
        }
      ]
    }
  ]
}
```

Konfirmasi digunakan untuk menyelesaikan pemeriksaan dan menerapkan penyesuaian persediaan berdasarkan hasil opname.

## 9. Riwayat Stok

`GET /api/stock-history`

Endpoint ini digunakan untuk memperoleh riwayat pergerakan persediaan.

Query parameter:

| Parameter | Tipe | Keterangan |
|---|---|---|
| `search` | String | Pencarian data riwayat |
| `type` | String | `STOCK_IN`, `STOCK_OUT`, atau `ADJUSTMENT` |
| `startDate` | String | Tanggal awal |
| `endDate` | String | Tanggal akhir |

Contoh:

```http
GET /api/stock-history?type=STOCK_IN&startDate=2026-12-01&endDate=2026-12-20
```

## 10. Dashboard

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/dashboard` | Mengambil data dashboard |
| `GET` | `/api/dashboard/filters` | Mengambil pilihan filter dashboard |

### 10.1 Mengambil Data Dashboard

`GET /api/dashboard`

Parameter periode:

| Parameter | Nilai | Keterangan |
|---|---|---|
| `period` | `7d` | Tujuh hari terakhir |
| `period` | `30d` | Tiga puluh hari terakhir |
| `period` | `this_month` | Bulan berjalan |
| `period` | `last_month` | Bulan sebelumnya |
| `period` | `custom` | Rentang tanggal tertentu |
| `startDate` | `YYYY-MM-DD` | Tanggal awal untuk periode custom |
| `endDate` | `YYYY-MM-DD` | Tanggal akhir untuk periode custom |
| `granularity` | `day` atau `week` | Pengelompokan data |
| `category` | String | Filter kategori bahan baku |
| `materialId` | Integer | Filter berdasarkan ID bahan baku |

Contoh:

```http
GET /api/dashboard?period=30d&granularity=day
```

Untuk periode custom:

```http
GET /api/dashboard?period=custom&startDate=2026-12-01&endDate=2026-12-20
```

Rentang tanggal maksimal yang dapat diproses adalah 366 hari. Rentang lebih dari 31 hari akan menggunakan pengelompokan mingguan secara otomatis.

## 11. Laporan

`GET /api/reports/monthly`

Query parameter:

| Parameter | Tipe | Ketentuan |
|---|---|---|
| `month` | Integer | Angka 1 sampai 12 |
| `year` | Integer | Tahun antara 2000 sampai 2100 |

Contoh:

```http
GET /api/reports/monthly?month=12&year=2026
```

Response menyediakan informasi periode laporan, ringkasan stok masuk, stok keluar, penyesuaian, jumlah bahan baku, data transaksi, dan informasi persediaan.

## 12. Notifikasi

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/notifications` | Mengambil daftar notifikasi |
| `PATCH` | `/api/notifications/:key/read` | Menandai satu notifikasi telah dibaca |
| `POST` | `/api/notifications/read-all` | Menandai seluruh notifikasi telah dibaca |

Contoh menandai notifikasi:

```http
PATCH /api/notifications/low-stock-1/read
```

## 13. Forecasting

`GET /api/forecast`

Endpoint ini mengambil data hasil forecasting dari file `backend/data/forecasting_data.json`.

Respons `200`:

```json
{
  "success": true,
  "message": "Data prediksi penjualan berhasil diambil.",
  "data": []
}
```

Struktur isi `data` mengikuti data prediksi yang tersedia pada file forecasting.

## 14. AI Chatbot

| Method | Endpoint | Keterangan |
|---|---|---|
| `POST` | `/api/chat` | Mengirim pertanyaan kepada chatbot |
| `GET` | `/api/chat/sessions` | Mengambil daftar percakapan |
| `GET` | `/api/chat/sessions/:id` | Mengambil detail percakapan |
| `DELETE` | `/api/chat/sessions/:id` | Menghapus percakapan |

### 14.1 Mengirim Pertanyaan

`POST /api/chat`

Request:

```json
{
  "pertanyaan": "Berapa stok ayam giling saat ini?",
  "model": "gemini-3.8-flash"
}
```

Field:

| Field | Tipe | Keterangan |
|---|---|---|
| `pertanyaan` | String | Pertanyaan pengguna, wajib |
| `model` | String | `gemini-3.8-flash` atau `gpt-6-luna` |
| `sessionId` | Integer | ID percakapan sebelumnya, opsional |

Untuk melanjutkan percakapan:

```json
{
  "pertanyaan": "Bagaimana dengan stok bahan lainnya?",
  "model": "gemini-3.8-flash",
  "sessionId": 1
}
```

Respons berhasil dapat memuat informasi seperti:

```json
{
  "success": true,
  "sessionId": 1,
  "intent": "informasi_stok",
  "jawaban": "Data stok bahan baku tersedia pada sistem.",
  "model_dipakai": "gemini-3.8-flash",
  "latensi": 2.5,
  "biaya_usd": 0.0001
}
```

Field hasil AI mengikuti response yang dikembalikan oleh AI Service.

### 14.2 Mengambil Daftar Percakapan

`GET /api/chat/sessions`

### 14.3 Mengambil Detail Percakapan

`GET /api/chat/sessions/:id`

### 14.4 Menghapus Percakapan

`DELETE /api/chat/sessions/:id`

Penghapusan dilakukan berdasarkan ID sesi percakapan.

## 15. Health Check

`GET /api/health`

Endpoint ini digunakan untuk memeriksa apakah backend dapat berjalan dan terhubung ke database MySQL.

Respons berhasil:

```json
{
  "success": true,
  "message": "Backend Kane Dimsum berjalan dan database MySQL terhubung."
}
```

## 16. HTTP Status Code

| Status | Keterangan |
|---|---|
| `200 OK` | Request berhasil diproses |
| `201 Created` | Data berhasil dibuat |
| `400 Bad Request` | Data request tidak valid atau tidak memenuhi ketentuan |
| `401 Unauthorized` | Sesi tidak tersedia atau token tidak valid |
| `404 Not Found` | Data atau endpoint tidak ditemukan |
| `409 Conflict` | Operasi tidak dapat dilakukan karena terdapat konflik data |
| `500 Internal Server Error` | Terjadi kesalahan pada server |
| `502 Bad Gateway` | Backend gagal memperoleh respons dari layanan AI |

## 17. Catatan Integrasi

- Endpoint selain autentikasi dan health check menggunakan middleware autentikasi.
- Autentikasi menggunakan cookie JWT dengan nama `kane_admin_token`.
- Frontend wajib mengaktifkan `credentials: "include"` ketika melakukan request yang memerlukan autentikasi.
- Request unggah gambar menggunakan `multipart/form-data`.
- Request lainnya menggunakan JSON.
- Tanggal pada request transaksi menggunakan format `YYYY-MM-DD`.
- Komunikasi chatbot bergantung pada ketersediaan AI Service.
- Data forecasting dibaca dari file JSON yang disediakan pada direktori backend.
