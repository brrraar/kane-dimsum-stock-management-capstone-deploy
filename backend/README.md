
# Backend - Kane Dimsum Stock Management System

Backend merupakan bagian dari Kane Dimsum Stock Management System yang bertugas mengelola proses bisnis, pemrosesan data, serta komunikasi antara frontend, database, dan layanan AI.

Backend dikembangkan menggunakan Node.js dan Express.js dengan database MySQL sebagai tempat penyimpanan data. Melalui REST API, backend menyediakan layanan untuk pengelolaan bahan baku, pencatatan pergerakan stok, pemeriksaan persediaan, penyajian laporan, serta integrasi fitur AI.

## Fitur Utama

Beberapa fungsi yang disediakan oleh backend antara lain:

- **Authentication**: Mengelola proses login, pemeriksaan sesi pengguna, dan logout menggunakan JWT.
- **Master Bahan Baku**: Menyediakan operasi untuk menambahkan, melihat, memperbarui, menonaktifkan, mengaktifkan kembali, dan menghapus data bahan baku.
- **Manajemen Persediaan**: Mengambil informasi jumlah stok dan kondisi persediaan bahan baku.
- **Stok Masuk**: Mencatat penerimaan bahan baku, informasi pemasok, jumlah, dan tanggal kedaluwarsa.
- **Stok Keluar**: Mengelola pengeluaran bahan baku serta alokasi kuantitas dari batch persediaan.
- **Stok Opname**: Mendukung pemeriksaan stok fisik, pencatatan selisih, dan konfirmasi penyesuaian persediaan.
- **Riwayat Stok**: Menyediakan informasi aktivitas stok masuk, stok keluar, dan penyesuaian.
- **Dashboard**: Menyediakan ringkasan persediaan dan aktivitas pergerakan stok berdasarkan periode tertentu.
- **Laporan**: Menghasilkan ringkasan aktivitas persediaan berdasarkan bulan dan tahun.
- **Notifikasi**: Mengelola informasi notifikasi serta status notifikasi yang sudah dibaca.
- **Forecasting**: Menyediakan data hasil prediksi penjualan untuk ditampilkan pada aplikasi.
- **AI Chatbot**: Menghubungkan aplikasi dengan layanan AI untuk menjawab pertanyaan seputar informasi persediaan dan operasional Kane Dimsum.

## Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| Node.js | Runtime untuk menjalankan JavaScript pada sisi server |
| Express.js | Framework untuk membangun REST API |
| MySQL | Database relasional untuk menyimpan data aplikasi |
| mysql2 | Driver untuk menghubungkan Node.js dengan MySQL |
| JWT | Mekanisme autentikasi dan pengelolaan sesi |
| bcrypt | Melakukan hashing dan verifikasi password |
| Multer | Menangani unggahan gambar bahan baku |
| Joi | Memvalidasi data yang diterima melalui API |
| Helmet | Menambahkan konfigurasi keamanan HTTP |
| CORS | Mengatur akses komunikasi antara frontend dan backend |
| Cookie Parser | Membaca cookie pada HTTP request |
| Nodemon | Menjalankan ulang server secara otomatis saat pengembangan |

## Arsitektur Backend

Backend berperan sebagai penghubung antara frontend, database, dan layanan AI.

Secara umum, alur komunikasi sistem adalah sebagai berikut:

1. Frontend mengirimkan HTTP request ke endpoint backend.
2. Middleware melakukan pemeriksaan autentikasi dan validasi request apabila diperlukan.
3. Controller menerima request dan menjalankan proses sesuai fungsi endpoint.
4. Model berinteraksi dengan database MySQL untuk mengambil atau memperbarui data.
5. Untuk fitur chatbot, backend mengambil informasi persediaan dari database dan meneruskannya ke AI Service.
6. Backend mengirimkan hasil pemrosesan dalam format JSON kepada frontend.

```text
                 FRONTEND
              React + Vite
                    |
                    | HTTP Request
                    v
             BACKEND API
             Node.js + Express
                    |
          +---------+---------+
          |         |         |
          v         v         v
      Middleware  Controller  Validation
          |         |
          +---------+
                    |
                    v
                 Models
                    |
                    v
                MySQL DB
                    |
                    |
          +---------+---------+
          |                   |
          v                   v
       Forecast            AI Service
      Data JSON           FastAPI / AI
```

## Konfigurasi dan Persiapan

### 1. Persyaratan

Pastikan perangkat telah memiliki:

- Node.js
- npm
- MySQL atau MariaDB
- Database Kane Dimsum yang sudah dibuat dan dikonfigurasi

### 2. Masuk ke Direktori Backend

```bash
cd backend
```

### 3. Install Dependency

```bash
npm install
```

### 4. Konfigurasi Environment

Salin file `.env.example` menjadi `.env`.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Kemudian sesuaikan konfigurasi di dalam file `.env`:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password_database
DB_NAME=kane_dimsum_db

JWT_SECRET=ganti_dengan_secret_yang_kuat
JWT_EXPIRES_IN=1d
COOKIE_SECURE=false

FRONTEND_URL=http://localhost:5173

# AI Service
AI_URL=http://localhost:8000
AI_API_KEY=kunci_internal_ai_service
```

Keterangan:

| Variabel | Fungsi |
|---|---|
| `PORT` | Port yang digunakan backend |
| `DB_HOST` | Host database MySQL |
| `DB_PORT` | Port koneksi MySQL |
| `DB_USER` | Username database |
| `DB_PASSWORD` | Password database |
| `DB_NAME` | Nama database yang digunakan |
| `JWT_SECRET` | Secret untuk menandatangani JWT |
| `JWT_EXPIRES_IN` | Masa berlaku token autentikasi |
| `COOKIE_SECURE` | Mengatur penggunaan cookie melalui HTTPS |
| `FRONTEND_URL` | Alamat frontend yang diizinkan mengakses backend |
| `AI_URL` | Alamat layanan AI |
| `AI_API_KEY` | Kunci autentikasi komunikasi backend dengan AI Service |

Jangan membagikan file `.env` atau memasukkannya ke repository karena berisi konfigurasi dan kredensial yang bersifat pribadi.

### 5. Membuat Akun Admin

Backend menyediakan script untuk membuat akun admin pertama.

Tambahkan konfigurasi berikut ke file `.env`:

```env
ADMIN_NAME=Administrator Kane Dimsum
ADMIN_USERNAME=admin
ADMIN_PASSWORD=password_admin
```

Jalankan perintah:

```bash
node scripts/createAdmin.js
```

Script akan membuat akun admin dengan password yang telah di-hash menggunakan bcrypt.

Pastikan username belum digunakan pada database.

### 6. Menjalankan Backend

Mode pengembangan:

```bash
npm run dev
```

Mode normal:

```bash
npm start
```

Secara default, backend berjalan pada:

```text
http://localhost:3000
```

Untuk memeriksa koneksi backend dan database, buka endpoint:

```text
GET http://localhost:3000/api/health
```

Respons berhasil:

```json
{
  "success": true,
  "message": "Backend Kane Dimsum berjalan dan database MySQL terhubung."
}
```

## Integrasi dengan AI Service

Backend menyediakan integrasi dengan AI Service yang berjalan secara terpisah menggunakan FastAPI.

Integrasi ini digunakan untuk mendukung fitur chatbot AI. Sebelum mengirimkan pertanyaan ke layanan AI, backend mengambil informasi persediaan dari database, termasuk:

- Informasi jumlah stok bahan baku.
- Status ketersediaan bahan baku.
- Informasi batch dan tanggal kedaluwarsa.
- Riwayat transaksi stok terbaru.

Informasi tersebut kemudian diteruskan ke AI Service sebagai konteks untuk membantu menghasilkan jawaban yang sesuai dengan kondisi data persediaan.

Konfigurasi koneksi AI Service dilakukan melalui:

```env
AI_URL=http://localhost:8000
AI_API_KEY=kunci_internal_ai_service
```

Backend mengirimkan kunci tersebut melalui header `x-api-key`.

Untuk menjalankan integrasi secara lokal, AI Service harus dijalankan pada terminal terpisah. Dokumentasi konfigurasi dan cara menjalankannya dapat dilihat pada [README AI Service](../ai-service/README.md).

## Integrasi Forecasting

Backend juga menyediakan endpoint untuk mengambil data hasil forecasting yang akan digunakan pada halaman analisis dan rekomendasi.

Data prediksi disimpan dalam file:

```text
backend/data/forecasting_data.json
```

Data tersebut dibaca melalui modul forecasting dan diteruskan ke frontend melalui endpoint:

```http
GET /api/forecast
```

Dengan mekanisme tersebut, frontend dapat menampilkan hasil prediksi tanpa harus menjalankan proses pelatihan model secara langsung pada backend.

## Dokumentasi API

Dokumentasi endpoint backend disediakan secara terpisah agar informasi komunikasi antara frontend dan backend lebih mudah dipelajari.

Dokumentasi tersebut mencakup:

- Daftar endpoint dan metode HTTP.
- Mekanisme autentikasi.
- Parameter request.
- Format body JSON dan multipart form-data.
- Contoh response.
- Status kode HTTP dan penanganan error.

Lihat dokumentasi lengkap mengenai endpoint, metode HTTP, parameter, request, dan response pada [Kontrak API Backend](./KONTRAK%20API.md).

## Struktur Direktori

```text
backend/
├── data/
│   └── forecasting_data.json
│
├── scripts/
│   ├── createAdmin.js
│   └── seedStock.js
│
├── src/
│   ├── config/
│   │   └── database.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── chatController.js
│   │   ├── dashboardController.js
│   │   ├── forecastController.js
│   │   ├── health.controller.js
│   │   ├── inventoryController.js
│   │   ├── materialController.js
│   │   ├── notificationController.js
│   │   ├── reportController.js
│   │   ├── stockHistoryController.js
│   │   ├── stockInController.js
│   │   ├── stockOpnameController.js
│   │   └── stockOutController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── uploadMaterial.js
│   │   └── validate.js
│   │
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── validations/
│
├── uploads/
│   └── materials/
│
├── .env.example
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

### Penjelasan Direktori

| Direktori | Kegunaan |
|---|---|
| `data/` | Menyimpan data pendukung, termasuk hasil forecasting |
| `scripts/` | Menyediakan script untuk kebutuhan inisialisasi data dan akun |
| `config/` | Mengatur koneksi dan konfigurasi database |
| `controllers/` | Mengelola proses request dan response API |
| `middleware/` | Menangani autentikasi, validasi, dan upload file |
| `models/` | Mengatur operasi pengambilan dan pengolahan data pada database |
| `routes/` | Mendefinisikan endpoint API dan menghubungkannya dengan controller |
| `services/` | Menyediakan fungsi pendukung untuk komunikasi dengan layanan lain |
| `validations/` | Menentukan aturan validasi data request |
| `uploads/` | Menyimpan file gambar bahan baku yang diunggah |

## Catatan Pengembangan

- Backend menggunakan database MySQL sebagai penyimpanan utama sistem.
- Endpoint yang berhubungan dengan data internal dilindungi oleh middleware autentikasi.
- Autentikasi menggunakan JWT yang disimpan pada HTTP-only cookie dengan nama `kane_admin_token`.
- Request dari frontend perlu mengaktifkan pengiriman credentials agar cookie dapat digunakan.
- Data gambar bahan baku disimpan pada direktori `uploads/materials/`.
- Integrasi chatbot membutuhkan AI Service yang berjalan dan dapat diakses oleh backend.
- File forecasting digunakan sebagai sumber data prediksi yang dikirimkan ke frontend.
- Script `seedStock.js` menghapus beberapa data transaksi dan stok opname sebelum memasukkan data contoh. Gunakan hanya pada database pengujian yang sesuai, bukan pada database operasional.

## Project Status

Backend dikembangkan sebagai bagian dari Kane Dimsum Stock Management System untuk mendukung pengelolaan persediaan bahan baku secara terpusat, mulai dari pencatatan transaksi hingga penyajian informasi stok dan integrasi fitur AI.
