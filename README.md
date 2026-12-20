# Kane Dimsum Stock Management System

**Digitalisasi Pencatatan dan Pemantauan Stok Bahan Baku untuk Memastikan Ketersediaan Bahan Produksi Dimsum Mentai pada Kane Dimsum**

Capstone Project ASAH 2026 · Tim Kane Dimsum

### Repository

- **Repository Deployment:** [kane-dimsum-stock-management-capstone-deploy](https://github.com/brrraar/kane-dimsum-stock-management-capstone-deploy)
- **Repository Pengembangan:** [kane-dimsum-stock-management-capstone](https://github.com/brrraar/kane-dimsum-stock-management-capstone.git)

---

## Tentang Proyek

Kane Dimsum Stock Management System merupakan aplikasi berbasis web yang dikembangkan untuk membantu UMKM Kane Dimsum dalam mengelola dan memantau persediaan bahan baku secara digital.

Sebelumnya, pencatatan stok bahan baku masih dilakukan secara manual menggunakan media kertas. Kondisi tersebut berpotensi menyebabkan kesalahan pencatatan, ketidaksesuaian antara stok fisik dan catatan, serta keterlambatan dalam mengetahui bahan baku yang mulai menipis.

Melalui aplikasi ini, proses pengelolaan persediaan dilakukan secara lebih terstruktur, mulai dari pengelolaan data bahan baku, pencatatan stok masuk dan keluar, pemeriksaan stok opname, hingga pemantauan riwayat pergerakan persediaan.

Selain fitur manajemen stok, proyek ini mengintegrasikan Data Science dan Generative AI untuk mendukung analisis penjualan, forecasting, serta penyediaan informasi melalui chatbot.

## Permasalahan yang Diselesaikan

Beberapa permasalahan yang menjadi dasar pengembangan sistem ini adalah:

1. **Pencatatan stok masih manual.** Penggunaan media kertas berisiko menimbulkan kesalahan pencatatan dan perbedaan informasi antara catatan dengan kondisi fisik.
2. **Pemantauan persediaan belum terstruktur.** Pengguna membutuhkan waktu untuk mengetahui kondisi stok dan mengidentifikasi bahan baku yang mulai menipis.
3. **Riwayat pergerakan stok sulit ditelusuri.** Pencatatan stok masuk dan keluar perlu dikelola agar perubahan jumlah persediaan dapat diketahui.
4. **Informasi kedaluwarsa perlu dipantau.** Informasi batch dan tanggal kedaluwarsa diperlukan untuk membantu pengawasan bahan baku.
5. **Analisis penjualan membutuhkan pengolahan data.** Data transaksi dapat dimanfaatkan untuk memahami pola penjualan dan memperkirakan permintaan pada periode berikutnya.

Sistem dikembangkan untuk membantu proses pencatatan, pemantauan, dan penyediaan informasi tersebut melalui satu aplikasi yang terintegrasi.

## Fitur Utama

### 1. Stock Management System - Fullstack Development

- **Login dan Logout:** Mengelola autentikasi pengguna untuk mengakses aplikasi.
- **Dashboard Bahan Baku:** Menampilkan ringkasan kondisi persediaan bahan baku.
- **Manajemen Data Bahan Baku:** Mengelola nama, kategori, satuan, dan batas minimum stok.
- **Persediaan Bahan Baku:** Menampilkan jumlah dan kondisi persediaan.
- **Stok Masuk:** Mencatat penerimaan bahan baku beserta informasi batch dan tanggal kedaluwarsa.
- **Stok Keluar:** Mencatat pengeluaran bahan baku berdasarkan kebutuhan operasional.
- **Stok Opname:** Membandingkan stok sistem dengan stok fisik dan mencatat penyesuaian.
- **Riwayat Pergerakan Stok:** Menampilkan riwayat transaksi stok masuk, stok keluar, dan penyesuaian.
- **Notifikasi Stok Menipis:** Memberikan informasi ketika persediaan mencapai atau berada di bawah batas minimum.
- **Laporan Stok:** Menyediakan rekapitulasi persediaan dan fasilitas ekspor laporan.

### 2. Generative AI - Next-Gen AI Engineer

- **AI Chatbot:** Membantu pengguna memperoleh informasi terkait stok dan operasional Kane Dimsum melalui bahasa alami.
- **Intent Classification:** Mengidentifikasi maksud pertanyaan pengguna untuk menentukan alur pemrosesan chatbot.
- **Retrieval-Augmented Generation (RAG):** Mengambil informasi dari dokumen internal sebagai konteks jawaban chatbot.
- **Database Context Integration:** Menggunakan informasi persediaan, batch, dan riwayat stok yang dikirimkan oleh backend.
- **Guardrail Chatbot:** Membatasi jawaban chatbot pada ruang lingkup usaha Kane Dimsum dan menolak pertanyaan di luar konteks.
- **Forecasting SARIMA:** Menghasilkan estimasi penjualan harian agregat untuk 14 hari ke depan.

### 3. Data Science

- **Data Wrangling:** Membersihkan dan menyiapkan dataset penjualan sebelum digunakan dalam analisis.
- **Exploratory Data Analysis (EDA):** Mengidentifikasi karakteristik dan pola penjualan.
- **Business Analysis:** Menganalisis omzet, jumlah transaksi, produk terjual, kategori produk, dan pola penjualan.
- **Dashboard Analisis Penjualan:** Menampilkan indikator dan visualisasi data penjualan.
- **Forecasting Random Forest:** Memperkirakan jumlah penjualan setiap produk untuk periode November 2026 hingga Januari 2027.
- **Analisis dan Rekomendasi Kebutuhan Stok:** Memanfaatkan informasi penjualan sebagai salah satu pendukung perencanaan persediaan.

## Dataset

### Dataset Penjualan

Dataset utama diperoleh secara langsung dari pihak UMKM Kane Dimsum melalui hasil ekspor sistem kasir atau Point of Sale (POS).

Data yang digunakan merupakan data transaksi asli Kane Dimsum Cabang Renon, Denpasar, Bali, dengan periode Januari-Oktober 2026.

Setiap file Excel memiliki dua sheet utama:

- **Transaksi:** Berisi informasi umum transaksi, seperti tanggal, waktu, informasi pembeli, diskon, pajak, dan total pembayaran.
- **Detail Transaksi:** Berisi rincian barang yang terjual, seperti nama produk, kuantitas, satuan, harga, diskon, dan subtotal.

| Keterangan | Deskripsi |
|---|---|
| Nama Dataset | Dataset Penjualan Kane Dimsum |
| Sumber Data | Sistem POS Kane Dimsum |
| Cabang | Renon, Denpasar, Bali |
| Periode | Januari-Oktober 2026 |
| Format Awal | Excel (.xlsx) |
| Jumlah File | 10 file bulanan |
| Status Data | Data asli UMKM |
| Kondisi Awal | Data mentah (*raw data*) |

Dataset digunakan untuk proses data wrangling, analisis penjualan, pengembangan model forecasting, dan kebutuhan pengembangan AI Service.

**Tautan Dataset:** [Google Drive - Dataset Kane Dimsum](https://drive.google.com/drive/folders/1lwdSOjhZYf97oI7qCRuwWSbgFZjJADL0?usp=drive_link)

Dataset merupakan data internal milik Kane Dimsum yang diperoleh untuk keperluan proyek ASAH 2026. Penggunaan dan distribusinya tetap memperhatikan izin serta kerahasiaan data dari pihak UMKM.

## Arsitektur Sistem

Kane Dimsum Stock Management System menggunakan arsitektur yang terdiri dari frontend, backend, database, layanan AI, dan komponen Data Science.

Frontend berfungsi sebagai antarmuka pengguna. Backend menangani proses bisnis dan komunikasi dengan database, sekaligus menjadi penghubung antara aplikasi dengan AI Service.

Sementara itu, tim Data Science mengolah dataset penjualan dan menghasilkan model forecasting per produk. Hasil forecasting disiapkan dalam bentuk data yang dapat digunakan backend untuk ditampilkan pada aplikasi.

### Diagram Arsitektur

```mermaid
flowchart TD
    A[Pengguna] --> B[Frontend - React + Vite]

    B --> C[Backend - Node.js + Express]
    B --> D[AI Service - Python + FastAPI]

    C --> E[(MySQL Database)]
    C --> F[Data Forecasting JSON]

    D --> G[Chatbot AI - RAG]
    D --> H[Forecasting SARIMA]

    I[Dataset Penjualan POS] --> J[Data Preprocessing]
    J --> K[Random Forest Regressor]
    K --> F
```


### Penjelasan Alur Sistem

**1. Pengelolaan Persediaan**

Pengguna berinteraksi dengan aplikasi melalui frontend React. Ketika pengguna melakukan pencatatan atau meminta informasi stok, frontend mengirimkan HTTP request ke backend Express.

Backend memproses request melalui route dan controller yang sesuai. Selanjutnya, backend berkomunikasi dengan database MySQL untuk mengambil, menambahkan, atau memperbarui data persediaan.

**2. Integrasi Chatbot AI**

Ketika pengguna mengirim pertanyaan melalui chatbot, backend mengambil informasi persediaan yang diperlukan dari database. Informasi tersebut kemudian dikirimkan ke AI Service melalui REST API.

AI Service melakukan klasifikasi intent untuk mengidentifikasi maksud pertanyaan. Pertanyaan yang tidak sesuai dengan konteks usaha akan ditangani oleh guardrail.

Untuk pertanyaan yang didukung, sistem dapat mengambil informasi dari database maupun dokumen internal menggunakan mekanisme RAG. LLM kemudian menyusun jawaban berdasarkan konteks yang tersedia dan mengirimkannya kembali melalui backend ke frontend.

**3. Integrasi Forecasting Data Science**

Tim Data Science melakukan pengolahan dataset penjualan dan mengembangkan model Random Forest Regressor untuk memprediksi jumlah penjualan setiap produk.

Hasil forecasting disiapkan dalam file `backend/data/forecasting_data.json`. Backend membaca data tersebut melalui modul forecasting dan menyediakan hasilnya melalui REST API agar dapat ditampilkan pada halaman prediksi penjualan.

**4. Forecasting pada AI Service**

AI Service juga memiliki model SARIMA yang digunakan untuk memperkirakan penjualan harian secara agregat selama 14 hari ke depan.

Model SARIMA disimpan dalam format PKL dan dimuat kembali menggunakan Joblib. Implementasi dan dokumentasi model ini tersedia pada folder `ai-service/`.

Kedua model forecasting memiliki cakupan berbeda: Random Forest digunakan untuk prediksi per produk, sedangkan SARIMA digunakan untuk prediksi penjualan agregat.

## Teknologi yang Digunakan

| Tim | Komponen | Teknologi | Kegunaan |
|---|---|---|---|
| Fullstack | Frontend | React.js | Membangun antarmuka aplikasi. |
| Fullstack | Build Tool | Vite | Development server dan proses build frontend. |
| Fullstack | Styling | Tailwind CSS | Mengatur tampilan dan tata letak aplikasi. |
| Fullstack | HTTP Client | Axios | Komunikasi frontend dengan backend. |
| Fullstack | Chart | Recharts | Menampilkan visualisasi data dan prediksi. |
| Fullstack | Backend | Node.js dan Express.js | Menyediakan REST API dan mengelola proses bisnis. |
| Fullstack | Authentication | JWT dan bcrypt | Autentikasi dan pengamanan password. |
| Fullstack | Validation & Security | Joi dan Helmet | Validasi input dan pengamanan HTTP header. |
| Fullstack | Database | MySQL | Menyimpan data pengguna dan persediaan. |
| Generative AI | Programming | Python | Pengembangan layanan AI. |
| Generative AI | API Framework | FastAPI | Menyediakan REST API untuk model AI. |
| Generative AI | Forecasting | SARIMA dan Statsmodels | Prediksi penjualan agregat. |
| Generative AI | Intent Classification | Scikit-learn dan Linear SVM | Klasifikasi maksud pertanyaan. |
| Generative AI | Embedding | Sentence Transformers | Mengubah teks menjadi embedding. |
| Generative AI | Vector Database | ChromaDB | Menyimpan dan mencari embedding dokumen. |
| Generative AI | Language Model | Google Gemini dan OpenAI | Menghasilkan jawaban chatbot. |
| Generative AI | RAG | Retrieval-Augmented Generation | Mengambil konteks dari dokumen internal. |
| Data Science | Programming | Python | Pengolahan dan analisis data. |
| Data Science | Data Wrangling | Pandas dan NumPy | Membersihkan dan mentransformasikan data. |
| Data Science | Visualization | Matplotlib dan Seaborn | Visualisasi hasil eksplorasi data. |
| Data Science | Machine Learning | Scikit-learn | Pengembangan model Random Forest Regressor. |
| Data Science | Model Serialization | Joblib | Menyimpan dan memuat model. |
| Data Science | Development Environment | Google Colab | Pengolahan data dan pengembangan model. |

## Struktur Repository

Repository disusun berdasarkan pembagian tanggung jawab pengembangan, yaitu Fullstack Development, Generative AI, Data Science, dan dokumentasi proyek.

```text
kane-dimsum-stock-management-capstone/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── validations/
│   ├── data/
│   │   └── forecasting_data.json
│   ├── scripts/
│   ├── .env.example
│   ├── KONTRAK API.md
│   ├── package.json
│   └── README.md
│
├── ai-service/
│   ├── app/
│   │   ├── chatbot.py
│   │   ├── intent.py
│   │   ├── llm.py
│   │   ├── main.py
│   │   ├── paths.py
│   │   └── rag.py
│   ├── data/
│   │   ├── datasets/
│   │   ├── models/
│   │   ├── processed/
│   │   └── vector_store/
│   ├── docs/
│   │   └── business/
│   ├── scripts/
│   ├── .env.example
│   ├── requirements.txt
│   └── README.md
│
├── data-science/
│   ├── dataset_kotor/
│   ├── dataset_cleaned/
│   ├── models/
│   ├── notebook/
│   ├── visualization/
│   └── README.md
│
├── docs/
│   ├── API_KANE_DIMSUM_APP.pdf
│   ├── FIGMA PROTOTYPE DESIGN.png
│   ├── KAMUS DATA.pdf
│   ├── PANDUAN PEMAKAIAN.pdf
│   └── README.md
│
├── kane_dimsum_db.sql
├── .gitignore
└── README.md
```

## Dokumentasi Setiap Bagian

Untuk mempermudah proses pengembangan dan pemahaman sistem, setiap bagian repository memiliki dokumentasi tersendiri.

| Direktori | Deskripsi | Dokumentasi |
|---|---|---|
| `frontend/` | Antarmuka aplikasi, halaman pengelolaan stok, chatbot, dan prediksi penjualan. | [Frontend README](frontend/README.md) |
| `backend/` | REST API, autentikasi, proses bisnis, pengelolaan database, dan integrasi AI. | [Backend README](backend/README.md) |
| `ai-service/` | Model SARIMA, klasifikasi intent, RAG, chatbot, dan guardrail. | [AI Service README](ai-service/README.md) |
| `data-science/` | Dataset, data wrangling, EDA, visualisasi, dan forecasting Random Forest. | [Data Science README](data-science/README.md) |
| `docs/` | Dokumentasi API, desain antarmuka, kamus data, dan panduan penggunaan. | [Documentation README](docs/README.md) |

### Dokumentasi Pendukung

- [Dokumentasi API Aplikasi](docs/API_KANE_DIMSUM_APP.pdf)
- [Figma Prototype Design](docs/FIGMA%20PROTOTYPE%20DESIGN.png)
- [Kamus Data](docs/KAMUS%20DATA.pdf)
- [Panduan Pemakaian](docs/PANDUAN%20PEMAKAIAN.pdf)
- [Kontrak API Backend](backend/KONTRAK%20API.md)


## Instalasi dan Menjalankan Aplikasi

Bagian ini menjelaskan langkah instalasi Kane Dimsum Stock Management System pada lingkungan lokal. Sebelum memulai, pastikan seluruh kebutuhan perangkat lunak telah tersedia.

### Persiapan Lingkungan

Perangkat lunak yang dibutuhkan:

| Kebutuhan | Keterangan |
|---|---|
| Node.js dan npm | Menjalankan frontend dan backend |
| Python | Menjalankan AI Service |
| MySQL atau MariaDB | Menyimpan data aplikasi |
| HeidiSQL atau phpMyAdmin | Membantu mengelola database dan mengimpor SQL |
| Git | Mengunduh repository |

Pastikan Node.js, npm, dan Python dapat dijalankan melalui terminal. Periksa instalasi dengan perintah:

```powershell
node -v
npm -v
python --version
git --version
```

### 1. Clone Repository

Clone repository ke perangkat lokal:

```powershell
git clone https://github.com/brrraar/kane-dimsum-stock-management-capstone.git
```

Masuk ke direktori proyek:

```powershell
cd kane-dimsum-stock-management-capstone
```

Pastikan struktur direktori utama sudah terlihat:

```text
kane-dimsum-stock-management-capstone/
├── frontend/
├── backend/
├── ai-service/
├── data-science/
├── docs/
└── kane_dimsum_db.sql
```

### 2. Persiapan Database MySQL

Aplikasi menggunakan MySQL sebagai database utama untuk menyimpan informasi pengguna, bahan baku, persediaan, batch, transaksi stok, dan data pendukung lainnya.

**Langkah persiapan database:**

1. Jalankan MySQL atau MariaDB melalui perangkat lunak database yang digunakan.
2. Buka HeidiSQL atau phpMyAdmin.
3. Hubungkan aplikasi pengelola database ke server MySQL.
4. Pastikan server database berjalan dan dapat menerima koneksi.
5. Impor file `kane_dimsum_db.sql` yang tersedia pada direktori utama repository.

Jika menggunakan HeidiSQL:

1. Pilih koneksi database yang digunakan.
2. Buka menu untuk menjalankan file SQL.
3. Pilih file `kane_dimsum_db.sql`.
4. Jalankan seluruh perintah SQL.
5. Pastikan database `kane_dimsum_db` berhasil dibuat beserta tabel-tabelnya.

Database tersebut nantinya digunakan oleh backend untuk menjalankan proses pengelolaan persediaan.

### 3. Konfigurasi dan Menjalankan Frontend

Frontend dikembangkan menggunakan React.js dan Vite. Bagian ini bertanggung jawab menampilkan antarmuka aplikasi dan menerima interaksi dari pengguna.

Buka terminal PowerShell baru dari direktori utama repository.

**Masuk ke direktori frontend:**

```powershell
cd frontend
```

**Install dependency:**

```powershell
npm install
```

Perintah tersebut akan menginstal seluruh library yang dibutuhkan berdasarkan konfigurasi pada `package.json`.

**Buat file environment:**

Salin file `.env.example` menjadi `.env`:

```powershell
Copy-Item .env.example .env
```

Buka file `frontend/.env`, kemudian sesuaikan alamat backend:

```env
VITE_API_URL=http://localhost:3000/api
```

Keterangan:

| Variabel | Fungsi |
|---|---|
| `VITE_API_URL` | Menentukan alamat REST API backend yang digunakan frontend |

**Jalankan frontend:**

```powershell
npm run dev
```

Jika berhasil, Vite akan menampilkan alamat development server:

```text
http://localhost:5173
```

Buka alamat tersebut melalui browser untuk mengakses antarmuka aplikasi.

Biarkan terminal frontend tetap berjalan selama aplikasi digunakan.

### 4. Konfigurasi dan Menjalankan Backend

Backend dikembangkan menggunakan Node.js dan Express.js. Backend menangani proses bisnis aplikasi, autentikasi, komunikasi dengan database, serta integrasi dengan AI Service.

Buka terminal PowerShell baru dari direktori utama repository.

**Masuk ke direktori backend:**

```powershell
cd backend
```

**Install dependency:**

```powershell
npm install
```

**Buat file environment:**

```powershell
Copy-Item .env.example .env
```

Buka file `backend/.env`, kemudian sesuaikan konfigurasi berikut dengan database MySQL yang digunakan:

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
AI_API_KEY=kane-dimsum-ai-secret-key-2026
```

Sesuaikan nilai konfigurasi database dengan informasi koneksi MySQL pada perangkat masing-masing.

Keterangan:

| Variabel | Fungsi |
|---|---|
| `PORT` | Port untuk menjalankan backend |
| `DB_HOST` | Host server database |
| `DB_PORT` | Port koneksi MySQL |
| `DB_USER` | Username database |
| `DB_PASSWORD` | Password database |
| `DB_NAME` | Nama database aplikasi |
| `JWT_SECRET` | Secret untuk proses autentikasi JWT |
| `JWT_EXPIRES_IN` | Masa berlaku token autentikasi |
| `COOKIE_SECURE` | Pengaturan cookie untuk koneksi HTTPS |
| `FRONTEND_URL` | Alamat frontend yang diizinkan mengakses backend |
| `AI_URL` | Alamat AI Service |
| `AI_API_KEY` | Kunci untuk komunikasi backend dengan AI Service |

Pastikan nilai `AI_API_KEY` nantinya sama dengan nilai `AI_API_KEY` pada konfigurasi AI Service.

**Membuat akun admin:**

Backend menyediakan script `createAdmin.js` untuk membuat akun admin pertama.

Tambahkan konfigurasi berikut pada file `backend/.env`:

```env
ADMIN_NAME=Administrator Kane Dimsum
ADMIN_USERNAME=admin
ADMIN_PASSWORD=password_admin
```

Sesuaikan nama, username, dan password dengan akun yang ingin digunakan.

Jalankan script pembuatan akun:

```powershell
node scripts/createAdmin.js
```

Jika berhasil, terminal akan menampilkan:

```text
Akun admin berhasil dibuat.
```

Script ini hanya perlu dijalankan ketika akun admin belum tersedia pada database. Username yang sudah terdaftar tidak dapat dibuat ulang menggunakan script tersebut.

**Jalankan backend:**

```powershell
npm start
```

Jika berhasil, backend akan berjalan pada:

```text
http://localhost:3000
```

Untuk memeriksa koneksi backend dengan database, buka alamat berikut:

```text
http://localhost:3000/api/health
```

Pastikan backend berhasil terhubung dengan MySQL sebelum melanjutkan ke tahap berikutnya.

### 5. Konfigurasi dan Menjalankan AI Service

AI Service dikembangkan menggunakan Python dan FastAPI. Layanan ini menangani chatbot, klasifikasi intent, pencarian informasi menggunakan RAG, serta forecasting penjualan agregat menggunakan SARIMA.

Buka terminal PowerShell baru dari direktori utama repository.

**Masuk ke direktori AI Service:**

```powershell
cd ai-service
```

**Membuat virtual environment:**

Virtual environment digunakan agar dependency Python AI Service terpisah dari instalasi Python utama maupun proyek lainnya.

```powershell
python -m venv .venv
```

**Mengaktifkan virtual environment:**

```powershell
.\.venv\Scripts\Activate.ps1
```

Jika berhasil, nama environment akan muncul pada bagian awal terminal:

```text
(.venv) PS C:\...\ai-service>
```

Apabila PowerShell memblokir proses aktivasi karena Execution Policy, jalankan perintah berikut pada terminal yang sama:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Kemudian aktifkan kembali virtual environment:

```powershell
.\.venv\Scripts\Activate.ps1
```

**Install dependency:**

Pastikan virtual environment sudah aktif sebelum menjalankan perintah berikut:

```powershell
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

Dependency yang diinstal mencakup FastAPI, Uvicorn, Pandas, NumPy, Scikit-learn, Statsmodels, Sentence Transformers, ChromaDB, serta library pendukung integrasi LLM.

**Buat file environment:**

Salin file `.env.example` menjadi `.env`:

```powershell
Copy-Item .env.example .env
```

Buka file `ai-service/.env`, kemudian sesuaikan konfigurasi:

```env
GEMINI_API_KEY=isi_key_gemini
OPENAI_API_KEY=isi_key_openai
AI_API_KEY=kane-dimsum-ai-secret-key-2026
```

Keterangan:

| Variabel | Fungsi |
|---|---|
| `GEMINI_API_KEY` | API key untuk mengakses Google Gemini |
| `OPENAI_API_KEY` | API key untuk mengakses OpenAI |
| `AI_API_KEY` | Kunci autentikasi yang digunakan backend untuk mengakses AI Service |

Isi API key sesuai penyedia model yang ingin digunakan. Nilai `AI_API_KEY` harus sama persis dengan konfigurasi pada `backend/.env`.

Jangan membagikan API key atau memasukkan file `.env` ke repository.

**Menjalankan AI Service:**

Pastikan virtual environment masih aktif, kemudian jalankan:

```powershell
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Jika berhasil, AI Service dapat diakses pada:

```text
http://localhost:8000
```

Untuk memeriksa apakah layanan berjalan, buka:

```text
http://localhost:8000/health
```

Respons yang diharapkan:

```json
{
  "status": "ok"
}
```

Dokumentasi endpoint FastAPI juga dapat diakses melalui:

```text
http://localhost:8000/docs
```

Biarkan terminal AI Service tetap berjalan selama fitur chatbot digunakan.

### 6. Menjalankan Seluruh Komponen

Setelah konfigurasi selesai, aplikasi dijalankan menggunakan tiga terminal yang masing-masing menjalankan service berbeda.

| Terminal | Direktori | Perintah |
|---|---|---|
| Terminal 1 | `backend/` | `npm start` |
| Terminal 2 | `ai-service/` | `python -m uvicorn app.main:app --host 0.0.0.0 --port 8000` |
| Terminal 3 | `frontend/` | `npm run dev` |

Untuk AI Service, pastikan virtual environment sudah diaktifkan sebelum menjalankan perintah Uvicorn.

Urutan yang disarankan adalah:

1. Pastikan MySQL berjalan dan database sudah tersedia.
2. Jalankan backend dan pastikan koneksi database berhasil.
3. Aktifkan virtual environment dan jalankan AI Service.
4. Jalankan frontend.
5. Buka `http://localhost:5173` melalui browser.

Setelah seluruh service berjalan, pengguna dapat masuk ke aplikasi menggunakan akun admin yang telah dibuat sebelumnya.

### 7. Pemeriksaan Integrasi

Setelah aplikasi berhasil dijalankan, lakukan pemeriksaan sederhana untuk memastikan setiap komponen dapat berkomunikasi.

| Komponen | Cara Pemeriksaan | Hasil yang Diharapkan |
|---|---|---|
| Database | Periksa koneksi melalui backend | Backend berhasil terhubung dengan MySQL |
| Backend | Buka `/api/health` | API memberikan respons berhasil |
| AI Service | Buka `/health` | AI Service memberikan status `ok` |
| Frontend | Buka `http://localhost:5173` | Halaman aplikasi dapat ditampilkan |
| Autentikasi | Masuk menggunakan akun admin | Pengguna berhasil masuk ke aplikasi |
| Manajemen stok | Buka halaman bahan baku | Data bahan baku dapat ditampilkan |
| Chatbot | Kirim pertanyaan melalui chatbot | AI Service memproses pertanyaan dan mengembalikan jawaban |
| Forecasting | Buka halaman prediksi penjualan | Data hasil forecasting dapat ditampilkan |

Jika terjadi perubahan pada file `.env`, restart service terkait agar konfigurasi terbaru dapat dibaca.

---

## Alur Penggunaan Sistem

### Dari pencatatan stok ke informasi dan forecasting

1. **Pegawai mengelola data bahan baku.** Pengguna dapat menambahkan atau memperbarui informasi bahan baku melalui halaman Master Data Bahan Baku. Informasi tersebut disimpan oleh backend ke database MySQL dan digunakan sebagai referensi dalam pengelolaan persediaan.

2. **Pegawai mencatat stok masuk dan stok keluar.** Ketika bahan baku diterima, pegawai mencatat jumlah penerimaan, informasi batch, serta tanggal kedaluwarsa melalui fitur Stok Masuk. Ketika bahan baku digunakan atau dikeluarkan, pegawai mencatatnya melalui fitur Stok Keluar. Backend memproses perubahan persediaan dan menyimpan riwayat pergerakan stok ke database.

3. **Pegawai melakukan stok opname.** Pengguna membandingkan jumlah stok pada sistem dengan hasil pemeriksaan fisik. Jika terdapat perbedaan, hasil pemeriksaan dapat dicatat sebagai penyesuaian persediaan sehingga perubahan stok tetap memiliki riwayat.

4. **Pengguna memantau kondisi persediaan.** Dashboard mengambil informasi dari database melalui REST API backend. Informasi tersebut digunakan untuk menampilkan ringkasan stok, bahan baku yang menipis, kondisi persediaan, dan informasi pendukung lainnya.

5. **Pengguna meminta informasi melalui chatbot.** Ketika pertanyaan dikirimkan, backend mengambil konteks persediaan dari database, termasuk informasi stok, batch, dan riwayat transaksi. Backend kemudian meneruskan pertanyaan beserta konteks tersebut ke AI Service.

6. **AI Service memproses pertanyaan.** Model klasifikasi intent mengidentifikasi maksud pertanyaan pengguna. Sistem menggunakan mekanisme guardrail untuk membatasi pertanyaan di luar konteks Kane Dimsum. Untuk pertanyaan yang sesuai, sistem dapat mengambil informasi dari dokumen internal melalui RAG dan menggunakan LLM untuk menyusun jawaban. Hasilnya dikirim kembali melalui backend ke frontend.

7. **Pengguna melihat hasil forecasting penjualan.** Data transaksi penjualan yang telah diolah oleh tim Data Science digunakan untuk mengembangkan model Random Forest Regressor. Hasil prediksi per produk disimpan dalam `backend/data/forecasting_data.json`. Backend membaca data tersebut dan menyediakan hasilnya melalui endpoint `GET /api/forecast` agar dapat ditampilkan pada halaman prediksi penjualan.

8. **AI Service menyediakan forecasting agregat.** Selain forecasting per produk dari Data Science, AI Service memiliki model SARIMA untuk menghasilkan estimasi penjualan harian secara agregat selama 14 hari ke depan. Hasil prediksi tersedia melalui endpoint AI Service `GET /forecast` dan dapat digunakan sebagai informasi pendukung analisis penjualan.

Kedua model forecasting memiliki cakupan yang berbeda. Random Forest digunakan untuk memperkirakan jumlah penjualan setiap produk, sedangkan SARIMA digunakan untuk memperkirakan penjualan harian secara agregat.

Hasil forecasting dapat menjadi bahan pertimbangan dalam perencanaan produksi dan persediaan. Namun, hasil prediksi belum secara langsung menghitung kebutuhan setiap bahan baku karena komposisi bahan atau Bill of Materials (BOM) belum tersedia secara lengkap.

#### Panduan instalasi dan perintah menjalankan masing-masing komponen tersedia pada dokumentasi berikut:

- [Panduan menjalankan Frontend](frontend/README.md)
- [Panduan menjalankan Backend](backend/README.md)
- [Panduan menjalankan AI Service](ai-service/README.md)
- [Panduan Data Science dan model](data-science/README.md)

## Tim Pengembang

Proyek Kane Dimsum Stock Management System dikembangkan oleh enam anggota tim ASAH 2026 dengan pembagian peran berdasarkan learning path masing-masing.

| No. | Nama Anggota | ID Dicoding | Learning Path | Peran |
|:---:|---|---|---|---|
| 1 | **Hanson Philip** | `FS284B6Y0715` | AI Full-Stack Developer | Member |
| 2 | **Asep Mardianto** | `FS459B6Y0270` | AI Full-Stack Developer | Member |
| 3 | **Abrar Rahman Haqeem Bachrie** | `DS014B6Y0018` | Data Science Specialist | Leader |
| 4 | **I Wayan Arya Wikananda** | `DS014B6Y0766` | Data Science Specialist | Member |
| 5 | **Fahrel Ilham Jaya Kusuma** | `AE284B6Y0544` | Next-Gen AI Engineer | Member |
| 6 | **Muhammad Haikhal Al Hakim** | `AE284B6Y1172` | Next-Gen AI Engineer | Member |

## Batasan dan Pengembangan

Aplikasi ini dikembangkan sebagai prototype sistem manajemen stok bahan baku untuk mendukung kegiatan operasional Kane Dimsum.

Beberapa batasan yang perlu diperhatikan:

- Implementasi sistem berfokus pada pengelolaan persediaan bahan baku pada satu outlet.
- Hasil forecasting penjualan merupakan estimasi berdasarkan data historis dan bukan jaminan jumlah penjualan aktual.
- Forecasting penjualan belum secara langsung menghitung kebutuhan bahan baku setiap produk karena data komposisi bahan atau Bill of Materials (BOM) belum tersedia secara lengkap.
- Jawaban chatbot bergantung pada kelengkapan data database dan dokumen pengetahuan yang diberikan.
- Informasi yang dihasilkan sistem tetap perlu disesuaikan dengan kondisi operasional dan pemeriksaan pengguna.

Pengembangan berikutnya dapat mencakup penambahan data operasional, pengayaan dokumen pengetahuan, pengembangan integrasi forecasting dengan kebutuhan bahan baku, serta peningkatan kemampuan chatbot.

---

**Kane Dimsum Stock Management System - ASAH 2026**

Dikembangkan untuk mendukung pencatatan dan pemantauan persediaan bahan baku Kane Dimsum secara digital.
