
# Data Science

Data Science merupakan bagian dari pengembangan **Kane Dimsum Stock Management System** yang berfokus pada pengolahan, analisis, visualisasi, dan pemodelan data penjualan Kane Dimsum.

Tahapan pekerjaan dilakukan untuk menghasilkan informasi yang dapat membantu UMKM memahami kondisi dan perkembangan penjualan, mengidentifikasi karakteristik produk, serta memperkirakan jumlah penjualan pada periode mendatang.

Selain menghasilkan insight bisnis, bagian Data Science juga bertanggung jawab menyiapkan dataset yang telah dibersihkan, dokumentasi data, serta hasil analisis dan forecasting agar dapat dimanfaatkan oleh tim Full-Stack dan Next-Gen AI Engineer dalam pengembangan aplikasi.

## Objectives

Beberapa tujuan utama pengembangan Data Science pada proyek ini meliputi:

- Mengidentifikasi permasalahan bisnis dan merumuskan pertanyaan bisnis berdasarkan kebutuhan Kane Dimsum.
- Melakukan data wrangling untuk memastikan kualitas dan konsistensi dataset.
- Melakukan Exploratory Data Analysis (EDA) untuk memahami karakteristik dan pola penjualan.
- Menghasilkan visualisasi dan insight berdasarkan indikator bisnis yang relevan.
- Melakukan analisis lanjutan untuk memperoleh informasi lebih mendalam mengenai karakteristik transaksi dan produk.
- Mengembangkan model machine learning untuk melakukan forecasting jumlah penjualan produk.
- Mengevaluasi dan membandingkan performa model untuk menentukan model yang digunakan.
- Menyediakan dataset, model, dan hasil analisis agar dapat diintegrasikan dengan bagian aplikasi lainnya.

## Technology Stack

| Teknologi | Kegunaan |
|---|---|
| Python | Bahasa pemrograman untuk pengolahan dan analisis data. |
| Pandas | Data manipulation, cleaning, dan aggregation. |
| NumPy | Komputasi numerik dan pengolahan data. |
| Matplotlib | Visualisasi data. |
| Seaborn | Visualisasi statistik dan eksplorasi data. |
| Plotly | Pembuatan visualisasi interaktif. |
| Scikit-learn | Pengembangan, pelatihan, dan evaluasi model machine learning. |
| Jupyter Notebook | Lingkungan pengembangan dan dokumentasi analisis data. |
| Google Colab | Menjalankan notebook dan pengolahan dataset berbasis cloud. |
| Joblib / Pickle | Penyimpanan dan pemuatan model machine learning. |

## Project Workflow

Pengembangan Data Science dilakukan melalui beberapa tahapan berikut:

### 1. Business Understanding

Tahap awal dilakukan dengan mengidentifikasi permasalahan Kane Dimsum bersama tim dan menentukan bagaimana data dapat dimanfaatkan untuk mendukung solusi yang dikembangkan.

Salah satu permasalahan yang menjadi perhatian adalah kebutuhan untuk memahami perkembangan penjualan, performa produk, serta pola transaksi sebagai bahan pertimbangan dalam pengelolaan usaha.

Berdasarkan kebutuhan tersebut, dirumuskan lima pertanyaan bisnis yang menjadi dasar proses pengolahan data, analisis, dan visualisasi.

| No. | Pertanyaan Bisnis | Insight Hasil Analisis | Visualisasi |
|---|---|---|---|
| 1 | Bagaimana perkembangan omzet, jumlah transaksi, dan jumlah produk terjual selama Januari-Oktober 2026? | - Omzet tertinggi terjadi pada Maret sebesar **Rp70.182.007**, sedangkan omzet terendah terjadi pada Juli sebesar **Rp11.799.002**.<br><br>- Jumlah transaksi tertinggi terjadi pada Oktober sebanyak **425 transaksi**, sedangkan terendah terjadi pada Agustus sebanyak **120 transaksi**.<br><br>- Jumlah produk terjual tertinggi terjadi pada Agustus sebanyak **2.126 produk**, sedangkan terendah terjadi pada April sebanyak **456 produk**.<br><br>- Ketiga indikator menunjukkan pola yang berbeda. Maret memiliki omzet tertinggi, Oktober memiliki transaksi terbanyak, sedangkan Agustus memiliki kuantitas produk terjual tertinggi.<br><br>**Kesimpulan:** Performa penjualan mengalami fluktuasi. Omzet, jumlah transaksi, dan kuantitas produk perlu dilihat secara bersamaan untuk memperoleh gambaran penjualan yang lebih menyeluruh. | [Lihat Visualisasi 1](visualization/pertanyaan_bisnis/%5B1%5D%20Bagaimana%20perkembangan%20omzet%2C%20jumlah%20transaksi%2C%20dan%20jumlah%20produk%20terjual%20selama%20Januari%E2%80%93Oktober%202026.png) |
| 2 | Produk apa yang memberikan kontribusi omzet terbesar dan memiliki jumlah penjualan tertinggi? | - **Dimsum Mentai 20 pcs** menjadi produk dengan omzet terbesar, yaitu **Rp36.320.000** dari 454 produk terjual.<br><br>- **Dimsum Mentai 1 pcs** memiliki jumlah penjualan tertinggi sebanyak **2.157 produk**, dengan omzet Rp10.785.000.<br><br>- Produk 20 pcs Mix Variant Dimsum Mentai berada di posisi kedua berdasarkan omzet, yaitu Rp24.900.000.<br><br>- Chili Oil mencatat penjualan sebanyak 1.418 produk dengan omzet Rp5.660.002.<br><br>- Dimsum Mentai Mini Pack (3 pcs) dan (2 pcs) juga memiliki kuantitas penjualan cukup tinggi, masing-masing 967 dan 832 produk.<br><br>**Kesimpulan:** Produk dengan jumlah penjualan tertinggi belum tentu menjadi penyumbang omzet terbesar. Harga dan ukuran kemasan turut memengaruhi kontribusi pendapatan setiap produk. | [Lihat Visualisasi 2](visualization/pertanyaan_bisnis/%5B2%5D%20Produk%20apa%20yang%20memberikan%20kontribusi%20omzet%20terbesar%20dan%20memiliki%20jumlah%20penjualan%20tertinggi.png) |
| 3 | Bagaimana pola perkembangan omzet harian Kane Dimsum selama Januari-Oktober 2026? | - Dari 298 hari transaksi, rata-rata omzet harian mencapai **Rp794.421,25**, dengan median Rp487.000.<br><br>- Omzet harian tertinggi terjadi pada **17 Maret 2026**, yaitu Rp11.857.001.<br><br>- Omzet harian terendah terjadi pada **24 Agustus 2026**, yaitu Rp27.000.<br><br>- Standar deviasi omzet harian mencapai Rp1.268.180,61, lebih tinggi daripada rata-rata omzet harian.<br><br>- Sebanyak 50% hari transaksi memiliki omzet maksimal Rp487.000, sedangkan 75% hari transaksi memiliki omzet maksimal Rp847.750.<br><br>**Kesimpulan:** Omzet harian menunjukkan fluktuasi yang cukup tinggi dan belum merata. Beberapa hari dengan omzet sangat tinggi turut meningkatkan nilai rata-rata keseluruhan. | [Lihat Visualisasi 3](visualization/pertanyaan_bisnis/%5B3%5D%20Bagaimana%20pola%20perkembangan%20omzet%20harian%20Kane%20Dimsum%20selama%20Januari%E2%80%93Oktober%202026.png) |
| 4 | Bagaimana pola penjualan produk berdasarkan hari dalam seminggu selama Januari-Oktober 2026? | - **Rabu** mencatat omzet tertinggi sebesar **Rp39.128.006**, dengan 284 transaksi dan 2.204 produk terjual.<br><br>- **Minggu** memiliki omzet terendah sebesar Rp27.468.502, meskipun mencatat 321 transaksi.<br><br>- Sabtu dan Minggu memiliki jumlah transaksi tertinggi, masing-masing sebanyak 321 transaksi.<br><br>- Jumlah produk terjual pada Sabtu sebanyak 1.333 produk, sedangkan Minggu sebanyak 861 produk.<br><br>- Rabu memiliki jumlah produk terjual tertinggi, sedangkan Minggu memiliki jumlah produk terjual terendah.<br><br>**Kesimpulan:** Rabu menunjukkan performa tertinggi berdasarkan omzet dan jumlah produk terjual. Sementara itu, Minggu memiliki omzet dan kuantitas produk terjual terendah. Jumlah transaksi tidak selalu berbanding lurus dengan omzet maupun jumlah produk terjual. | [Lihat Visualisasi 4](visualization/pertanyaan_bisnis/%5B4%5D%20Bagaimana%20pola%20penjualan%20produk%20berdasarkan%20hari%20dalam%20seminggu%20selama%20Januari%E2%80%93Oktober%202026.png) |
| 5 | Bagaimana kontribusi masing-masing kategori produk terhadap total omzet dan jumlah produk terjual selama Januari-Oktober 2026? | - **Dimsum Mentai** menjadi kategori dengan kontribusi omzet terbesar, yaitu **Rp110.507.000 (46,68%)**, serta jumlah produk terjual tertinggi sebanyak 6.064 produk (66,11%).<br><br>- **Paket dan Hampers** berada di posisi kedua berdasarkan omzet, yaitu Rp71.427.000 (30,17%), meskipun jumlah produk terjual hanya 669 produk (7,29%).<br><br>- **Saus dan Pelengkap** memiliki jumlah produk terjual tertinggi kedua sebanyak 1.569 produk (17,10%), tetapi hanya menyumbang omzet Rp5.889.513 (2,49%).<br><br>- **Dimsum Mix Variant** menyumbang omzet Rp33.320.000 (14,07%) dengan jumlah penjualan 466 produk (5,08%).<br><br>- **Aksesori dan Pelengkap** memiliki kontribusi terendah, yaitu Rp19 (0,00%) dari omzet dan 19 produk (0,21%) dari jumlah penjualan.<br><br>**Kesimpulan:** Dimsum Mentai mendominasi penjualan dari sisi omzet maupun kuantitas. Sementara itu, Paket dan Hampers menghasilkan omzet besar meskipun volume penjualannya relatif rendah. | [Lihat Visualisasi 5](visualization/pertanyaan_bisnis/%5B5%5D%20Bagaimana%20kontribusi%20masing-masing%20kategori%20produk%20terhadap%20total%20omzet%20dan%20jumlah%20produk%20terjual%20selama%20Januari%E2%80%93Oktober%202026.png) |

Kelima pertanyaan bisnis tersebut menjadi dasar dalam menentukan proses pengolahan data, indikator analisis, dan visualisasi yang dihasilkan.

### 2. Gathering

Data yang digunakan dalam analisis diperoleh dari data penjualan Kane Dimsum selama periode Januari-Oktober 2026.

Dataset mencakup informasi transaksi penjualan, nama produk, jumlah produk terjual, harga, diskon, subtotal, serta tanggal dan waktu transaksi.

Data dikumpulkan dari file transaksi penjualan bulanan, kemudian digabungkan menjadi satu dataset untuk memudahkan proses pengolahan dan analisis.

Selain data penjualan, repository juga menyediakan data pendukung berupa informasi bahan baku serta pembelian dan pengeluaran Kane Dimsum.

**Sumber data:**

- Dataset penjualan Januari-Oktober 2026.
- Data bahan baku Kane Dimsum.
- Data pembelian dan pengeluaran Kane Dimsum.

### 3. Data Wrangling

Data wrangling dilakukan untuk memastikan dataset memiliki struktur, tipe data, dan kualitas yang sesuai sebelum digunakan dalam proses analisis.

Tahapan yang dilakukan meliputi:

**Data Gathering**

- Memuat dataset penjualan.
- Menggabungkan data transaksi ke dalam satu dataset.
- Memeriksa jumlah baris dan kolom.
- Mengidentifikasi nama kolom dan rentang tanggal transaksi.

**Data Assessing**

- Memeriksa tipe data setiap kolom.
- Memeriksa missing values.
- Memeriksa duplikasi data.
- Memeriksa nilai yang tidak valid.
- Memeriksa konsistensi nama produk dan satuan.
- Memeriksa kemungkinan outlier menggunakan metode Interquartile Range (IQR).
- Memeriksa konsistensi perhitungan transaksi.

**Data Cleaning**

- Menyeragamkan penulisan nama produk dan satuan.
- Mengonversi tipe data sesuai karakteristik masing-masing kolom.
- Memperbaiki ketidaksesuaian perhitungan transaksi.
- Menambahkan kolom turunan untuk kebutuhan analisis.
- Melakukan identifikasi dan pemberian penanda outlier.

Hasil akhir proses cleaning menghasilkan dataset dengan **3.531 baris dan 17 kolom** tanpa missing values maupun duplikasi baris.

Dataset hasil cleaning disimpan dalam [dataset_penjualan_gabungan_sorted_clean.csv](dataset_cleaned/dataset_penjualan_gabungan_sorted_clean.csv).

### 4. Exploratory Data Analysis (EDA)

Exploratory Data Analysis dilakukan untuk memahami karakteristik dataset dan menemukan pola penjualan Kane Dimsum.

Analisis eksploratif mencakup:

- Distribusi jumlah produk terjual.
- Perkembangan penjualan berdasarkan waktu.
- Perbandingan performa penjualan setiap produk.
- Distribusi transaksi berdasarkan hari.
- Distribusi transaksi berdasarkan periode waktu.
- Pemeriksaan dan analisis outlier.
- Analisis karakteristik nilai transaksi.

Hasil EDA digunakan sebagai dasar untuk menentukan pendekatan analisis lanjutan dan kebutuhan feature engineering pada proses forecasting.

Notebook pengolahan data dan EDA dapat dilihat pada [Analisis Penjualan Kane Dimsum dan Data Wrangling.ipynb](notebook/Analisis%20Penjualan%20Kane%20Dimsum%20dan%20Data%20Wrangling.ipynb).

## 5. Business Analysis dan Visualisasi

Analisis penjualan dilakukan untuk memahami performa bisnis Kane Dimsum selama periode Januari-Oktober 2026. Proses analisis mengacu pada lima pertanyaan bisnis yang telah dirumuskan pada tahap *Business Understanding*.

### 5.1 Business Questions dan Key Findings

| ID | Business Question | Key Findings |
|:---:|---|---|
| **BQ01** | Bagaimana perkembangan omzet, jumlah transaksi, dan jumlah produk terjual? | Maret mencatat omzet tertinggi sebesar **Rp70,18 juta**. Oktober memiliki transaksi terbanyak (**425 transaksi**), sedangkan Agustus mencatat kuantitas penjualan tertinggi (**2.126 produk**). |
| **BQ02** | Produk apa yang memberikan kontribusi omzet terbesar dan memiliki jumlah penjualan tertinggi? | **Dimsum Mentai 20 pcs** menjadi penyumbang omzet terbesar (**Rp36,32 juta**), sedangkan **Dimsum Mentai 1 pcs** memiliki kuantitas penjualan tertinggi (**2.157 produk**). |
| **BQ03** | Bagaimana pola perkembangan omzet harian Kane Dimsum? | Rata-rata omzet harian mencapai **Rp794.421,25**, dengan omzet tertinggi **Rp11.857.001** pada 17 Maret 2026. Perbedaan rata-rata dan median menunjukkan adanya fluktuasi omzet yang cukup besar. |
| **BQ04** | Bagaimana pola penjualan produk berdasarkan hari dalam seminggu? | Rabu mencatat omzet tertinggi sebesar **Rp39,13 juta** dan kuantitas penjualan tertinggi sebanyak **2.204 produk**. Minggu menjadi hari dengan omzet terendah. |
| **BQ05** | Bagaimana kontribusi masing-masing kategori produk terhadap omzet dan jumlah produk terjual? | **Dimsum Mentai** mendominasi dengan kontribusi omzet **46,68%** dan kuantitas penjualan **66,11%** dari keseluruhan penjualan. |

### 5.2 Business Analysis Visualization

Berikut merupakan visualisasi yang dihasilkan untuk menjawab masing-masing pertanyaan bisnis.

**BQ01 - Monthly Sales Performance**

Analisis perkembangan omzet, jumlah transaksi, dan kuantitas produk terjual setiap bulan.

![Monthly Sales Performance](visualization/pertanyaan_bisnis/%5B1%5D%20Bagaimana%20perkembangan%20omzet%2C%20jumlah%20transaksi%2C%20dan%20jumlah%20produk%20terjual%20selama%20Januari%E2%80%93Oktober%202026.png)

**BQ02 - Product Sales Performance**

Analisis kontribusi omzet dan kuantitas penjualan untuk mengidentifikasi produk dengan performa penjualan tertinggi.

![Product Sales Performance](visualization/pertanyaan_bisnis/%5B2%5D%20Produk%20apa%20yang%20memberikan%20kontribusi%20omzet%20terbesar%20dan%20memiliki%20jumlah%20penjualan%20tertinggi.png)

**BQ03 - Daily Revenue Trend**

Analisis perubahan omzet berdasarkan tanggal transaksi untuk melihat pola dan fluktuasi pendapatan harian.

![Daily Revenue Trend](visualization/pertanyaan_bisnis/%5B3%5D%20Bagaimana%20pola%20perkembangan%20omzet%20harian%20Kane%20Dimsum%20selama%20Januari%E2%80%93Oktober%202026.png)

**BQ04 - Sales Performance by Day**

Perbandingan omzet, jumlah transaksi, dan kuantitas produk terjual berdasarkan hari dalam seminggu.

![Sales Performance by Day](visualization/pertanyaan_bisnis/%5B4%5D%20Bagaimana%20pola%20penjualan%20produk%20berdasarkan%20hari%20dalam%20seminggu%20selama%20Januari%E2%80%93Oktober%202026.png)

**BQ05 - Product Category Contribution**

Analisis kontribusi setiap kategori produk terhadap total omzet dan kuantitas penjualan.

![Product Category Contribution](visualization/pertanyaan_bisnis/%5B5%5D%20Bagaimana%20kontribusi%20masing-masing%20kategori%20produk%20terhadap%20total%20omzet%20dan%20jumlah%20produk%20terjual%20selama%20Januari%E2%80%93Oktober%202026.png)

### 5.3 Advanced Analysis

Selain analisis utama, dilakukan analisis lanjutan untuk mengeksplorasi karakteristik produk, pola pembelian, serta perilaku transaksi pelanggan.

| No. | Analysis | Method | Objective |
|:---:|---|---|---|
| 01 | **Pareto Analysis** | Pareto Principle | Mengidentifikasi produk yang memberikan kontribusi terbesar terhadap total omzet. |
| 02 | **Market Basket Analysis** | Association Analysis | Menemukan kombinasi produk yang muncul secara bersamaan dalam transaksi. |
| 03 | **Transaction Value Segmentation** | Binning | Mengelompokkan transaksi berdasarkan nilai subtotal untuk memahami distribusi nilai transaksi. |
| 04 | **Transaction Time Segmentation** | Manual Grouping | Mengidentifikasi aktivitas transaksi berdasarkan enam periode waktu: Dini Hari, Pagi, Siang, Sore, Malam, dan Larut Malam. |

**Advanced Analysis Visualization**

Visualisasi berikut menampilkan hasil eksplorasi lanjutan terhadap pola transaksi dan karakteristik penjualan.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>01. Pareto Analysis</strong>
      <br><br>
      <a href="visualization/analisis_lanjutan/Konsetrasi%20Produk%20dengan%20Pareto%20Analisis.png">
        <img src="visualization/analisis_lanjutan/Konsetrasi%20Produk%20dengan%20Pareto%20Analisis.png" alt="Pareto Analysis" width="100%">
      </a>
      <br>
      <sub>Identifikasi konsentrasi kontribusi omzet berdasarkan produk.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>02. Market Basket Analysis</strong>
      <br><br>
      <a href="visualization/analisis_lanjutan/Kombinasi%20Produk%20dalam%20Satu%20Transaksi%20dengan%20Market%20Basket%20Analysis.png">
        <img src="visualization/analisis_lanjutan/Kombinasi%20Produk%20dalam%20Satu%20Transaksi%20dengan%20Market%20Basket%20Analysis.png" alt="Market Basket Analysis" width="100%">
      </a>
      <br>
      <sub>Identifikasi kombinasi produk yang dibeli dalam satu transaksi.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>03. Transaction Value Segmentation</strong>
      <br><br>
      <a href="visualization/analisis_lanjutan/Segmentasi%20Nilai%20Transaksi%20Menggunakan%20Binning.png">
        <img src="visualization/analisis_lanjutan/Segmentasi%20Nilai%20Transaksi%20Menggunakan%20Binning.png" alt="Transaction Value Segmentation" width="100%">
      </a>
      <br>
      <sub>Pengelompokan transaksi berdasarkan nilai subtotal.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>04. Transaction Time Segmentation</strong>
      <br><br>
      <a href="visualization/analisis_lanjutan/Manual%20Grouping%20Pola%20Segmen%20Transaksi%20Berdasarkan%20Waktu.png">
        <img src="visualization/analisis_lanjutan/Manual%20Grouping%20Pola%20Segmen%20Transaksi%20Berdasarkan%20Waktu.png" alt="Transaction Time Segmentation" width="100%">
      </a>
      <br>
      <sub>Pengelompokan aktivitas transaksi berdasarkan periode waktu.</sub>
    </td>
  </tr>
</table>

Hasil analisis lanjutan memberikan perspektif tambahan mengenai konsentrasi pendapatan, kombinasi pembelian produk, distribusi nilai transaksi, serta waktu terjadinya aktivitas penjualan.

## 6. Data Dictionary

Data dictionary disusun untuk memberikan penjelasan mengenai setiap kolom dalam dataset hasil cleaning sehingga dapat dipahami dan digunakan oleh anggota tim lainnya.

Dataset utama: [dataset_penjualan_gabungan_sorted_clean.csv](dataset_cleaned/dataset_penjualan_gabungan_sorted_clean.csv).

| No. | Nama Kolom | Tipe Data | Keterangan |
|---|---|---|---|
| 1 | Id | String | Identitas detail data transaksi. |
| 2 | Id Transaksi | String | Identitas transaksi penjualan. |
| 3 | Nama Barang | String | Nama produk yang dijual. |
| 4 | Qty | Integer | Jumlah produk yang terjual. |
| 5 | Satuan | String | Satuan produk. |
| 6 | Harga | Integer | Harga satuan produk. |
| 7 | Total Harga | Integer | Total harga produk sebelum pengurangan diskon. |
| 8 | Diskon | Integer | Nilai diskon transaksi produk. |
| 9 | SubTotal | Integer | Nilai subtotal setelah memperhitungkan diskon. |
| 10 | Tanggal Transaksi | Datetime | Tanggal dan waktu transaksi dilakukan. |
| 11 | Waktu | String | Kategori periode waktu transaksi. |
| 12 | Bulan | Integer | Nomor bulan transaksi (1-12). |
| 13 | Hari | String | Nama hari transaksi. |
| 14 | Nama_Bulan | String | Nama bulan transaksi. |
| 15 | Hari_Ke | Integer | Nomor urutan hari dalam seminggu (0 = Senin hingga 6 = Minggu). |
| 16 | Kategori Produk | String | Kategori produk berdasarkan karakteristik nama produk. |
| 17 | is_Outlier | Integer | Penanda outlier, dengan 0 = bukan outlier dan 1 = outlier. |

**Catatan:** Kolom `is_Outlier` digunakan untuk membedakan data transaksi normal dan data yang teridentifikasi sebagai outlier berdasarkan proses pemeriksaan menggunakan metode IQR.

## 7. Forecasting Model Development

Selain analisis deskriptif, dilakukan pengembangan model machine learning untuk memperkirakan jumlah penjualan produk Kane Dimsum selama tiga bulan ke depan.

Model forecasting dikembangkan menggunakan pendekatan supervised learning dengan algoritma regresi.

### Dataset Preparation

Dataset hasil cleaning digunakan sebagai sumber data utama untuk proses forecasting.

Tahapan persiapan data meliputi:

- Mengubah data transaksi menjadi agregasi penjualan bulanan berdasarkan nama produk.
- Menghitung total kuantitas penjualan setiap produk pada setiap bulan.
- Memisahkan data penjualan normal dan data outlier.
- Mengisi periode bulanan yang tidak memiliki catatan penjualan dengan nilai 0.
- Menyeleksi produk berdasarkan konsistensi aktivitas penjualan.

Berdasarkan proses seleksi, terdapat **22 produk kandidat forecasting** dengan minimal enam bulan aktif penjualan.

### Feature Engineering

Feature engineering dilakukan untuk membentuk fitur berdasarkan riwayat penjualan setiap produk.

Fitur yang digunakan meliputi:

| Fitur | Keterangan |
|---|---|
| Lag_1 | Jumlah penjualan pada satu bulan sebelumnya. |
| Lag_2 | Jumlah penjualan pada dua bulan sebelumnya. |
| Lag_3 | Jumlah penjualan pada tiga bulan sebelumnya. |
| MA_3 | Rata-rata jumlah penjualan selama tiga bulan sebelumnya. |

Target model adalah jumlah penjualan produk pada periode yang diprediksi.

### Train-Test Split

Pembagian dataset dilakukan berdasarkan urutan waktu untuk mempertahankan struktur data time series dan menghindari penggunaan informasi masa depan dalam proses training.

- **Training:** Periode data hingga Agustus 2026.
- **Testing:** September-Oktober 2026.

Pembagian diterapkan pada dua skenario dataset, yaitu dengan outlier dan tanpa outlier.

### Model Training

Dua algoritma digunakan untuk membandingkan performa forecasting:

1. **Linear Regression**

   Digunakan sebagai model pembanding untuk mempelajari hubungan antara fitur historis penjualan dan jumlah penjualan produk.

2. **Random Forest Regressor**

   Digunakan untuk mempelajari pola penjualan melalui kombinasi beberapa decision tree dan menghasilkan prediksi berdasarkan hasil agregasi model.

Random Forest menggunakan konfigurasi `n_estimators=50` dan `random_state=42` pada eksperimen yang didokumentasikan dalam notebook.

Notebook forecasting dapat dilihat pada [Model Forecasting Random Forrest.ipynb](notebook/Model%20Forecasting%20Random%20Forrest.ipynb).

## 8. Model Evaluation

Evaluasi dilakukan menggunakan data testing untuk membandingkan hasil prediksi dengan nilai penjualan aktual.

Metrik evaluasi yang digunakan:

- **Mean Absolute Error (MAE):** Mengukur rata-rata selisih absolut antara nilai aktual dan prediksi. Semakin kecil nilainya, semakin baik.
- **Root Mean Squared Error (RMSE):** Mengukur besarnya kesalahan prediksi dengan memberikan penalti lebih besar terhadap kesalahan yang tinggi. Semakin kecil nilainya, semakin baik.
- **R-squared (R²):** Mengukur kemampuan model dalam menjelaskan variasi data aktual. Nilai yang lebih tinggi menunjukkan kemampuan penjelasan model yang lebih baik.

### Hasil Perbandingan Model

**Skenario dengan Outlier**

| Model | MAE | RMSE | R² |
|---|---:|---:|---:|
| Linear Regression | 22,67 | 49,75 | 0,60 |
| Random Forest | 26,04 | 58,94 | 0,44 |

**Skenario tanpa Outlier**

| Model | MAE | RMSE | R² |
|---|---:|---:|---:|
| Linear Regression | 14,45 | 35,19 | 0,32 |
| Random Forest | 13,84 | 31,64 | 0,45 |

Berdasarkan hasil evaluasi, **Random Forest Regressor pada skenario tanpa outlier** dipilih sebagai model forecasting karena menghasilkan MAE dan RMSE yang lebih rendah serta R² yang lebih tinggi dibandingkan Linear Regression pada skenario yang sama.

Model terpilih memiliki hasil evaluasi:

| Metrik | Hasil |
|---|---:|
| MAE | 13,84 |
| RMSE | 31,64 |
| R² | 0,45 |

Model Random Forest dipilih karena menghasilkan performa terbaik dibandingkan model lainnya pada pengujian menggunakan data tanpa outlier. Model ini memperoleh nilai MAE sebesar 13,84 dan RMSE sebesar 31,64, yang menunjukkan tingkat kesalahan prediksi lebih rendah dibandingkan model pembanding. Selain itu, nilai R² sebesar 0,45 menunjukkan bahwa model mampu menjelaskan sebagian pola variasi penjualan berdasarkan data historis.

Meskipun nilai R² belum terlalu tinggi, Random Forest tetap dipilih karena memberikan hasil prediksi yang lebih baik secara keseluruhan pada skenario pengujian tersebut. Model ini juga dapat digunakan untuk memprediksi penjualan setiap produk berdasarkan pola penjualan pada bulan-bulan sebelumnya. Dengan demikian, hasil forecasting dapat menjadi bahan pertimbangan dalam memperkirakan kebutuhan stok bahan baku, meskipun hasil prediksinya tetap bersifat estimasi dan bukan angka penjualan yang pasti.

## 9. Load Model Random Forest

Model Random Forest yang telah dilatih disimpan dalam format Pickle dan dapat dimuat kembali menggunakan Joblib tanpa harus mengulang proses training.

**Model:** Random Forest Regressor

**Konfigurasi:** `RandomForestRegressor(n_estimators=50, random_state=42)`

**Download model:** [DS_forecast_model_random_forest.pkl](https://drive.google.com/file/d/1FHqgZAshGBvc5hXU_rKjI3gVXyxwSOcY/view?usp=sharing)

### Persiapan

    python -m venv .venv
    .venv\Scripts\activate          # Windows
    source .venv/bin/activate       # Mac/Linux
    pip install -r requirements.txt

#### Forecasting Penjualan per Produk 3 Bulan Kedepan Periode November 2026 - Januari 2027 (Random Forest Regressor)

`RandomForestRegressor(n_estimators=50, random_state=42)`. Fitur inputnya:

| Fitur | Arti |
|-------|------|
| `Lag_1` | Penjualan 1 hari sebelumnya |
| `Lag_2` | Penjualan 2 hari sebelumnya |
| `Lag_3` | Penjualan 3 hari sebelumnya |
| `MA_3` | Rata-rata penjualan 3 hari terakhir |

```python
import gdown
import joblib

FILE = "DS_forecast_model_random_forest.pkl"

gdown.download(id="1FHqgZAshGBvc5hXU_rKjI3gVXyxwSOcY", output=FILE, quiet=False)

model = joblib.load(FILE)
print(model)   # RandomForestRegressor(n_estimators=50, random_state=42)

# urutan input: Lag_1, Lag_2, Lag_3, MA_3
hasil = model.predict([[10, 12, 8, 10]])
print("Hasil Prediksi:", hasil[0])   
```

## 10. Forecasting dan Hasil Prediksi

Model Random Forest Regressor yang telah dipilih digunakan untuk memperkirakan jumlah penjualan setiap produk selama tiga bulan mendatang.

**Periode forecasting:**

- November 2026
- Desember 2026
- Januari 2027

Forecasting dilakukan secara bertahap menggunakan tiga bulan terakhir sebagai fitur awal.

Pada setiap iterasi, hasil prediksi bulan sebelumnya digunakan sebagai bagian dari riwayat untuk membentuk fitur prediksi bulan berikutnya.

Hasil forecasting mencakup:

- Nama produk.
- Periode prediksi.
- Lag_1.
- Lag_2.
- Lag_3.
- MA_3.
- Prediksi penjualan.

Terdapat **22 produk** yang diprediksi dengan total **66 hasil prediksi** untuk tiga periode tersebut.

Hasil prediksi kemudian divisualisasikan untuk memperlihatkan perbandingan antara penjualan aktual dan estimasi penjualan pada periode mendatang.

## 10. Model dan Hasil Export

Model forecasting yang digunakan disimpan dalam format Pickle agar dapat dimanfaatkan kembali tanpa harus mengulang proses pelatihan model.

**File model:** [DS_forecast_model_random_forest.pkl](models/DS_forecast_model_random_forest.pkl)

Hasil forecasting juga disiapkan dalam format CSV dengan nama `hasil_forecasting_kane_dimsum.csv`.

File hasil forecasting dapat digunakan sebagai data pendukung integrasi dengan aplikasi utama.

## Integrasi dengan Tim Lain

Hasil pengolahan dan pemodelan data pada bagian Data Science disiapkan agar dapat dimanfaatkan oleh bagian lain dalam pengembangan Kane Dimsum Stock Management System.

| Tim | Artefak yang Digunakan | Bentuk Pemanfaatan |
|---|---|---|
| **Full-Stack Development** | [Dataset hasil cleaning](dataset_cleaned/dataset_penjualan_gabungan_sorted_clean.csv), [Model Random Forest](models/DS_forecast_model_random_forest.pkl), dan hasil forecasting. | Memanfaatkan data dan model forecasting untuk mendukung pengembangan fitur prediksi penjualan serta menampilkan estimasi penjualan produk pada aplikasi web. |
| **Next-Gen AI Engineer** | [Dataset hasil cleaning](dataset_cleaned/dataset_penjualan_gabungan_sorted_clean.csv), [Notebook Data Wrangling dan EDA](notebook/Analisis%20Penjualan%20Kane%20Dimsum%20dan%20Data%20Wrangling.ipynb), serta hasil analisis bisnis. | Menggunakan dataset terstruktur dan insight bisnis sebagai referensi dalam pengembangan layanan AI yang membutuhkan informasi terkait produk dan penjualan. |
| **Seluruh Tim** | [Data Dictionary](#6-data-dictionary), dokumentasi, dan hasil analisis. | Menjadi acuan bersama untuk memahami struktur dataset, definisi kolom, dan interpretasi informasi sehingga pertukaran data antarbagian tetap konsisten. |

### Artefak Data Science

Berikut merupakan kumpulan file dan hasil pekerjaan yang disiapkan dalam repository:

| Artefak | File / Direktori |
|---|---|
| Dataset hasil cleaning | [dataset_penjualan_gabungan_sorted_clean.csv](dataset_cleaned/dataset_penjualan_gabungan_sorted_clean.csv) |
| Notebook Data Wrangling dan EDA | [Analisis Penjualan Kane Dimsum dan Data Wrangling.ipynb](notebook/Analisis%20Penjualan%20Kane%20Dimsum%20dan%20Data%20Wrangling.ipynb) |
| Notebook Forecasting | [Model Forecasting Random Forrest.ipynb](notebook/Model%20Forecasting%20Random%20Forrest.ipynb) |
| Model Random Forest | [DS_forecast_model_random_forest.pkl](models/DS_forecast_model_random_forest.pkl) |
| Visualisasi Business Analysis | [pertanyaan_bisnis](visualization/pertanyaan_bisnis/) |
| Visualisasi Advanced Analysis | [analisis_lanjutan](visualization/analisis_lanjutan/) |
| Data Dictionary | [Lihat Data Dictionary](#6-data-dictionary) |

## Struktur Direktori

```text
data-science/
│
├── dataset_kotor/
│   ├── Bahan Baku Dimsum.xlsx
│   ├── Pembelian dan Pengeluaran Kane Dimsum.xlsx
│   ├── Penjualan Januari 2026.xlsx
│   ├── Penjualan Februari 2026.xlsx
│   ├── Penjualan Maret 2026.xlsx
│   ├── Penjualan April 2026.xlsx
│   ├── Penjualan Mei 2026.xlsx
│   ├── Penjualan Juni 2026.xlsx
│   ├── Penjualan Juli 2026.xlsx
│   ├── Penjualan September 2026.xlsx
│   └── Penjualan Oktober 2026.xlsx
│
├── dataset_cleaned/
│   └── dataset_penjualan_gabungan_sorted_clean.csv
│
├── models/
│   └── DS_forecast_model_random_forest.pkl
│
├── notebook/
│   ├── Analisis Penjualan Kane Dimsum dan Data Wrangling.ipynb
│   ├── Model Forecasting Random Forrest.ipynb
│   └── README.md
│
├── visualization/
│   ├── pertanyaan_bisnis/
│   │   ├── [1] Bagaimana perkembangan omzet, jumlah transaksi, dan jumlah produk terjual selama Januari-Oktober 2026.png
│   │   ├── [2] Produk apa yang memberikan kontribusi omzet terbesar dan memiliki jumlah penjualan tertinggi.png
│   │   ├── [3] Bagaimana pola perkembangan omzet harian Kane Dimsum selama Januari-Oktober 2026.png
│   │   ├── [4] Bagaimana pola penjualan produk berdasarkan hari dalam seminggu selama Januari-Oktober 2026.png
│   │   └── [5] Bagaimana kontribusi masing-masing kategori produk terhadap total omzet dan jumlah produk terjual selama Januari-Oktober 2026.png
│   │
│   └── analisis_lanjutan/
│       ├── Kombinasi Produk dalam Satu Transaksi dengan Market Basket Analysis.png
│       ├── Konsetrasi Produk dengan Pareto Analisis.png
│       ├── Manual Grouping Pola Segmen Transaksi Berdasarkan Waktu.png
│       └── Segmentasi Nilai Transaksi Menggunakan Binning.png
│
└── README.md
```

## Project Status

Pengolahan dan analisis data penjualan telah dilakukan untuk periode Januari-Oktober 2026. Dataset hasil cleaning, visualisasi pertanyaan bisnis, analisis lanjutan, serta pengembangan dan evaluasi model forecasting telah disiapkan.

Model Random Forest Regressor pada skenario tanpa outlier telah dipilih dan digunakan untuk menghasilkan estimasi penjualan November 2026 hingga Januari 2027.

Hasil pengolahan data dan forecasting selanjutnya digunakan sebagai pendukung pengembangan fitur analisis dan prediksi penjualan pada Kane Dimsum Stock Management System.
