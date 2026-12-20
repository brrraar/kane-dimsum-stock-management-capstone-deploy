# SOP Manajemen Stok Bahan Baku & Panduan Sistem Kane Dimsum

## Pencatatan Stok Masuk
Setiap penerimaan bahan baku dari pemasok wajib dicatat melalui menu **Stok Masuk** dengan mengisi nama bahan baku, jumlah, satuan, pemasok, tanggal masuk, dan tanggal kedaluwarsa. Sistem secara otomatis membuat kode batch baru (`BATCH-...`) untuk melacak umur simpan setiap pengiriman.

## Pencatatan Stok Keluar
Pengambilan bahan baku untuk kebutuhan produksi harian dapur dicatat melalui menu **Stok Keluar**. Sistem menerapkan metode **FEFO (First Expired First Out)**, yaitu batch dengan tanggal kedaluwarsa paling dekat otomatis digunakan terlebih dahulu agar tidak ada bahan baku yang terbuang.

## Monitoring Persediaan dan Stok Menipis
Pegawai dan admin wajib memantau menu **Persediaan Bahan Baku** setiap pagi sebelum produksi dimulai. Bahan baku dengan status **Menipis** (jumlah di bawah batas minimum stok) atau **Habis** harus segera diajukan pembelian ulang (restock) ke pemasok pada hari yang sama.

## Penanganan Batch Kedaluwarsa
Batch bahan baku yang mendekati tanggal kedaluwarsa (kurang dari atau sama dengan 7 hari) berstatus **Segera Kedaluwarsa** dan diprioritaskan untuk produksi hari itu. Batch yang sudah melewati tanggal kedaluwarsa berstatus **Kedaluwarsa**, tidak boleh digunakan untuk produksi, dan harus dipisahkan serta dicatat penyesuaiannya melalui menu **Stok Opname**.

## Prosedur Stok Opname
Stok opname dilakukan minimal seminggu sekali melalui menu **Stok Opname** untuk mencocokkan jumlah stok sistem dengan stok fisik di gudang/chiller. Jika terdapat selisih, admin wajib mengisi catatan alasan selisih sebelum mengonfirmasi opname agar stok sistem otomatis disesuaikan.

## Laporan dan Prediksi Kebutuhan Produksi
Riwayat seluruh transaksi masuk, keluar, dan penyesuaian dapat dipantau di menu **Riwayat Stok** dan diekspor pada menu **Laporan Stok**. Menu **Prediksi Penjualan** membantu memperkirakan kebutuhan produksi 14 hari ke depan sebagai acuan perencanaan pembelian bahan baku.
