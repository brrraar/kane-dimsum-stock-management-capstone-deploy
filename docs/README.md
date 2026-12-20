# Documentations

Folder docs/ merupakan bagian dokumentasi dari Kane Dimsum Stock Management System yang berisi berbagai dokumen pendukung pengembangan dan penggunaan aplikasi. Dokumentasi ini disusun untuk memberikan informasi mengenai rancangan antarmuka, struktur data, komunikasi antar layanan, serta panduan penggunaan sistem.

Dokumen yang tersedia ditujukan bagi anggota tim pengembang, pihak UMKM Kane Dimsum, maupun pengguna aplikasi agar dapat memahami rancangan, implementasi, dan cara penggunaan sistem secara lebih terstruktur.

## Table of Contents

- [Objectives](#objectives)
- [Documentation Overview](#documentation-overview)
- [Struktur Direktori](#struktur-direktori)
- [Keterangan File](#keterangan-file)
- [Project Status](#project-status)

## Objectives

Dokumentasi pada folder ini memiliki beberapa tujuan utama, yaitu:

- Menyediakan dokumentasi API sebagai acuan komunikasi antara frontend, backend, dan layanan AI.
- Mendokumentasikan rancangan antarmuka aplikasi melalui desain dan prototipe Figma.
- Menjelaskan struktur, atribut, tipe data, dan deskripsi dataset yang digunakan dalam proyek.
- Menyediakan panduan penggunaan aplikasi untuk membantu pengguna memahami setiap fitur yang tersedia.
- Menjadi referensi bersama bagi tim pengembang dan pihak UMKM selama proses pengembangan maupun penggunaan sistem.


## Documentation Overview

Folder ini menyediakan beberapa dokumen utama dengan fungsi sebagai berikut:

### 1. API Documentation

File: API_KANE_DIMSUM_APP.pdf

Dokumen ini berisi dokumentasi REST API yang digunakan dalam Kane Dimsum Stock Management System. Dokumentasi mencakup daftar endpoint, HTTP method, modul, serta fungsi setiap endpoint yang tersedia pada aplikasi.

Informasi yang didokumentasikan meliputi:

- Authentication: Login, logout, dan pengelolaan sesi pengguna.
- Health Check: Pemeriksaan kondisi backend dan koneksi database.
- Master Data: Pengelolaan data bahan baku.
- Inventory: Pengambilan informasi persediaan bahan baku.
- Stock In & Stock Out: Pengelolaan transaksi stok masuk dan keluar.
- Stock Opname: Pemeriksaan dan penyesuaian persediaan.
- Dashboard: Pengambilan data indikator dan visualisasi persediaan.
- Reports: Pengelolaan dan pengambilan data laporan.
- AI Services: Integrasi layanan chatbot dan forecasting.

Dokumentasi ini digunakan sebagai referensi bagi tim pengembang dalam memahami endpoint dan komunikasi antar layanan aplikasi.

Dokumen: [API Documentations](https://github.com/brrraar/kane-dimsum-stock-management-capstone/blob/master/docs/API_KANE_DIMSUM_APP.pdf) 

###  2. Figma Prototype Design

File: FIGMA PROTOTYPE DESIGN.png

Dokumen ini berisi tampilan desain dan prototipe antarmuka Kane Dimsum Stock Management System yang dirancang menggunakan Figma.

Desain mencakup gambaran visual halaman dan komponen aplikasi sebagai acuan dalam proses pengembangan frontend. Prototipe ini membantu tim memahami struktur navigasi, tata letak, serta alur interaksi pengguna sebelum dan selama implementasi aplikasi.

Dokumen: [Figma Prototype Design](https://github.com/brrraar/kane-dimsum-stock-management-capstone/blob/57ea8cac04a069f4851c0d1284519625f20f87b4/docs/FIGMA%20PROTOTYPE%20DESIGN.png)

### 3. Data Dictionary

File: KAMUS DATA.pdf

Dokumen ini berisi kamus data yang digunakan dalam proyek Kane Dimsum Stock Management System. Dokumentasi mencakup penjelasan mengenai dataset penjualan dan struktur data yang digunakan dalam proses pengolahan, analisis, serta pengembangan sistem.

Informasi yang tersedia meliputi:

- Latar belakang dan sumber dataset.
- Deskripsi dataset dan karakteristik data.
- Nama atribut atau kolom.
- Tipe data setiap atribut.
- Deskripsi dan keterangan masing-masing kolom.
- Informasi pendukung untuk memahami penggunaan dataset.

Dokumen ini menjadi acuan bagi tim Data Science, Full-Stack Development, dan Next-Gen AI Engineer dalam memahami struktur serta penggunaan data agar proses integrasi antarbagian tetap konsisten.

Dokumen: [Kamus Data Kane Dimsum](https://github.com/brrraar/kane-dimsum-stock-management-capstone/blob/46de9dea19b1fd5e933d3d2b322dfded53774d4c/docs/KAMUS%20DATA.pdf)

### 4. User Manual

File: PANDUAN PEMAKAIAN.pdf

Dokumen ini merupakan panduan penggunaan Kane Dimsum Stock Management System yang disusun untuk membantu pengguna memahami cara mengoperasikan aplikasi dan memanfaatkan fitur yang tersedia.

Panduan dilengkapi dengan penjelasan langkah-langkah penggunaan serta tangkapan layar antarmuka aplikasi agar pengguna dapat mengikuti setiap proses dengan lebih mudah.

Materi yang dibahas meliputi:

- Login dan Logout: Proses masuk dan keluar dari aplikasi.
- Dashboard Pemantauan Stok Bahan Baku: Melihat ringkasan dan kondisi persediaan.
- Master Data Bahan Baku: Menambahkan, mengubah, dan mengelola data bahan baku.
- Persediaan Bahan Baku: Memantau jumlah dan kondisi stok.
- Stok Masuk: Mencatat penerimaan bahan baku.
- Stok Keluar: Mencatat pengeluaran bahan baku.
- Stok Opname: Melakukan pemeriksaan dan penyesuaian stok fisik.
- Riwayat Stok: Melihat riwayat pergerakan persediaan.
- Laporan Stok: Melihat dan mengekspor laporan persediaan.
- Chatbot AI: Menggunakan chatbot untuk memperoleh informasi terkait Kane Dimsum.
- Prediksi Penjualan: Melihat hasil forecasting dan visualisasi prediksi penjualan.

Dokumen ini ditujukan bagi pemilik usaha maupun pegawai Kane Dimsum sebagai panduan dalam mengoperasikan sistem untuk mendukung kegiatan pengelolaan persediaan sehari-hari.

Dokumen: [Panduan Pemakaian Kane Dimsum Stock Management System](https://github.com/brrraar/kane-dimsum-stock-management-capstone/blob/36910796ffffc45e347abe8297ed864c9964a924/docs/PANDUAN%20PEMAKAIAN.pdf)

## Struktur Direktori

Berikut merupakan struktur direktori dokumentasi dalam repository:

```text
docs/
│
├── API_KANE_DIMSUM_APP.pdf
│
├── FIGMA PROTOTYPE DESIGN.png
│
├── KAMUS DATA.pdf
│
├── PANDUAN PEMAKAIAN.pdf
│
└── README.md 
```

## Keterangan File

| No. | Nama File | Deskripsi |
|:---:|---|---|
| 1 | `API_KANE_DIMSUM_APP.pdf` | Dokumentasi endpoint REST API aplikasi. |
| 2 | `FIGMA PROTOTYPE DESIGN.png` | Desain dan prototipe antarmuka aplikasi. |
| 3 | `KAMUS DATA.pdf` | Dokumentasi struktur dan atribut dataset. |
| 4 | `PANDUAN PEMAKAIAN.pdf` | Panduan penggunaan fitur aplikasi. |

## Project Status

Dokumentasi pendukung Kane Dimsum Stock Management System telah disiapkan untuk menunjang proses pengembangan, integrasi, dan penggunaan aplikasi. Dokumen API digunakan sebagai referensi komunikasi antar layanan, desain Figma sebagai acuan antarmuka, kamus data sebagai referensi struktur dataset, serta panduan pemakaian sebagai petunjuk operasional bagi pengguna.
