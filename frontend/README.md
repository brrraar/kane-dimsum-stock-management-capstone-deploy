
# Frontend

Frontend merupakan bagian antarmuka pengguna dari **Kane Dimsum Stock Management System** yang dikembangkan menggunakan React.js dan Vite. Bagian ini menyediakan tampilan dan interaksi bagi pegawai maupun owner dalam mengelola serta memantau persediaan bahan baku Kane Dimsum.

Frontend terintegrasi dengan backend melalui REST API untuk mengambil, mengirim, memperbarui, dan mengelola data persediaan. Selain itu, frontend menyediakan antarmuka untuk mengakses layanan Chatbot AI dan informasi hasil forecasting penjualan.

## Technology Stack

| Teknologi | Kegunaan |
|---|---|
| React.js 19 | Membangun antarmuka aplikasi berbasis komponen. |
| Vite | Menjalankan development server dan proses build aplikasi. |
| Tailwind CSS 4 | Mengatur tampilan, styling, dan tata letak antarmuka. |
| Axios | Menghubungkan frontend dengan backend melalui HTTP request. |
| React Icons | Menyediakan ikon untuk komponen dan navigasi aplikasi. |
| Recharts | Menampilkan visualisasi data dan grafik forecasting. |
| jsPDF | Membuat dan mengekspor laporan dalam format PDF. |
| jspdf-autotable | Membantu pembuatan tabel pada laporan PDF. |
| xlsx-js-style | Membuat dan mengekspor laporan Excel dengan dukungan styling. |

## Menjalankan Frontend

### 1. Persiapan

Pastikan **Node.js** dan **npm** sudah terinstal pada perangkat. Selain itu, pastikan backend dan database telah dikonfigurasi agar frontend dapat terhubung dengan layanan API dan mengakses data aplikasi.

### 2. Konfigurasi Environment

Sebelum menjalankan aplikasi, buat file `.env` pada direktori `frontend/` dengan mengacu pada konfigurasi yang tersedia di `.env.example`.

Sesuaikan konfigurasi alamat API backend:

```env
VITE_API_URL=http://localhost:3000/api
```

Keterangan:
- `VITE_API_URL`: Menentukan alamat dasar REST API yang digunakan frontend untuk berkomunikasi dengan backend.

Sesuaikan URL tersebut dengan alamat backend yang digunakan, baik pada lingkungan pengembangan lokal maupun deployment.

### 3. Instalasi Dependency dan Menjalankan Aplikasi

Masuk ke direktori frontend, kemudian instal seluruh dependency yang dibutuhkan dan jalankan development server:

```bash
cd frontend
npm install
npm run dev
```

Setelah proses berhasil, frontend dapat diakses melalui browser pada alamat:

`http://localhost:5173`

## Fitur dan Halaman

| Halaman | Fungsi |
|---|---|
| Login | Mengelola autentikasi pengguna sebelum mengakses aplikasi. |
| Dashboard | Menampilkan ringkasan kondisi persediaan, seperti total bahan baku, stok menipis, stok habis, dan total transaksi. Dilengkapi visualisasi serta filter data. |
| Master Data Bahan Baku | Mengelola informasi bahan baku, meliputi penambahan, perubahan, pencarian, dan pengelolaan status data bahan baku. |
| Persediaan Bahan Baku | Menampilkan informasi saldo dan kondisi persediaan bahan baku. |
| Stok Masuk | Mencatat penerimaan bahan baku, termasuk informasi batch dan tanggal kedaluwarsa. |
| Stok Keluar | Mencatat pengeluaran bahan baku berdasarkan kebutuhan dan ketersediaan stok. |
| Stok Opname | Melakukan pemeriksaan stok fisik, membandingkannya dengan stok sistem, dan mencatat penyesuaian persediaan. |
| Riwayat Stok | Menampilkan riwayat pergerakan persediaan, termasuk transaksi masuk, keluar, dan penyesuaian stok. |
| Laporan Stok | Menampilkan informasi dan rekapitulasi persediaan serta menyediakan fasilitas ekspor laporan PDF dan Excel. |
| Chatbot AI | Menyediakan antarmuka percakapan dengan chatbot berbasis Generative AI untuk membantu pengguna memperoleh informasi terkait Kane Dimsum dan persediaan bahan baku. |
| Prediksi Penjualan | Menampilkan informasi hasil forecasting penjualan dan visualisasi prediksi untuk membantu memahami perkiraan penjualan produk. |

## Integrasi dengan Backend

Frontend menggunakan Axios sebagai HTTP client untuk berkomunikasi dengan backend melalui REST API.

Konfigurasi koneksi API berada pada:

`src/services/api.js`

Konfigurasi tersebut menggunakan environment variable `VITE_API_URL` dengan alamat default `http://localhost:3000/api`.

Request menggunakan konfigurasi `withCredentials: true` untuk mendukung pengiriman cookie dalam proses autentikasi dan komunikasi dengan server.

Layanan yang diakses frontend mencakup:

- Autentikasi pengguna dan pengelolaan sesi.
- Pengambilan serta pengelolaan data bahan baku.
- Pencatatan transaksi stok masuk dan keluar.
- Pengelolaan stok opname dan riwayat persediaan.
- Pengambilan data dashboard, notifikasi, dan laporan.
- Komunikasi dengan chatbot AI.
- Pengambilan hasil forecasting penjualan.

## Struktur Direktori

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   │   └── images/
│   │
│   ├── components/
│   │   ├── common/
│   │   └── modals/
│   │
│   ├── pages/
│   │   ├── dashboard/
│   │   ├── login/
│   │   ├── master-data/
│   │   ├── transaksi/
│   │   │   ├── persediaan/
│   │   │   ├── stok-masuk/
│   │   │   ├── stok-keluar/
│   │   │   └── stok-opname/
│   │   └── informasi/
│   │       ├── chatbot/
│   │       ├── laporan-stok/
│   │       ├── prediksi-penjualan/
│   │       └── riwayat-stok/
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   ├── input.css
│   └── output.css
│
├── .env.example
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

### Keterangan Direktori

- `assets/`: Menyimpan aset visual yang digunakan dalam antarmuka aplikasi.
- `components/`: Menyimpan komponen UI yang digunakan kembali, seperti sidebar, header, tabel, dan modal.
- `pages/`: Menyimpan implementasi setiap halaman dan fitur aplikasi berdasarkan kelompok fungsinya.
- `services/`: Menyimpan konfigurasi dan layanan komunikasi HTTP dengan backend.
- `App.jsx`: Mengatur tampilan awal aplikasi, pemeriksaan sesi pengguna, serta perpindahan halaman.
- `main.jsx`: Menjadi entry point untuk menjalankan aplikasi React.
- `input.css` dan `output.css`: Menangani stylesheet dan hasil kompilasi CSS aplikasi.

## Project Status
Frontend telah dikembangkan dengan mengintegrasikan halaman utama pengelolaan persediaan, autentikasi pengguna, komunikasi REST API, serta tampilan untuk mengakses layanan AI dan forecasting.
