import db from "../config/database.js";
import inventoryModel from "../models/inventoryModel.js";

const AI_URL = process.env.AI_URL || "http://localhost:8000";

export async function panggilAI(path, opsi = {}) {
  const response = await fetch(`${AI_URL}${path}`, {
    ...opsi,
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.AI_API_KEY || "",
      ...(opsi.headers || {}),
    },
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`AI service ${response.status}: ${errText}`);
  }

  return response.json();
}

export async function ambilStok() {
  const items = await inventoryModel.findAll("");
  const stok = items.map((item) => {
    const jumlah = Number(item.current_stock ?? 0);
    const minimum = Number(item.minimum_stock ?? 0);
    const status = jumlah <= 0 ? "HABIS" : jumlah <= minimum ? "MENIPIS" : "AMAN";
    return {
      nama: item.name,
      jumlah,
      satuan: item.unit,
      minimum,
      status,
    };
  });

  const [batchRows] = await db.execute(`
    SELECT
      b.batch_code AS kode_batch,
      m.name AS bahan,
      b.remaining_quantity AS sisa,
      m.unit AS satuan,
      DATE_FORMAT(b.expiry_date, '%Y-%m-%d') AS kedaluwarsa,
      DATEDIFF(b.expiry_date, CURDATE()) AS sisa_hari,
      CASE
        WHEN b.expiry_date IS NULL THEN 'Tidak ditentukan'
        WHEN b.expiry_date < CURDATE() THEN 'Kedaluwarsa'
        WHEN b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN 'Segera Kedaluwarsa'
        ELSE 'Aman'
      END AS status_batch
    FROM stock_batches b
    INNER JOIN materials m ON m.id = b.material_id
    WHERE b.remaining_quantity > 0 AND m.is_active = TRUE
    ORDER BY b.expiry_date ASC, b.id ASC
    LIMIT 20
  `);

  const batches = batchRows.map((b) => ({
    kode_batch: b.kode_batch,
    bahan: b.bahan,
    sisa: Number(b.sisa ?? 0),
    satuan: b.satuan,
    kedaluwarsa: b.kedaluwarsa,
    sisa_hari: b.sisa_hari,
    status_batch: b.status_batch,
  }));

  const [riwayatRows] = await db.execute(`
    SELECT
      st.transaction_code AS kode,
      st.transaction_type AS tipe,
      DATE_FORMAT(st.transaction_date, '%Y-%m-%d') AS tanggal,
      TIME_FORMAT(st.transaction_time, '%H:%i:%s') AS waktu,
      m.name AS bahan,
      std.quantity AS jumlah,
      std.unit AS satuan,
      COALESCE(st.supplier, st.notes, '-') AS keterangan
    FROM stock_transactions st
    INNER JOIN stock_transaction_details std ON std.transaction_id = st.id
    INNER JOIN materials m ON m.id = std.material_id
    ORDER BY st.transaction_date DESC, st.id DESC
    LIMIT 15
  `);

  const riwayat = riwayatRows.map((r) => ({
    kode: r.kode,
    tipe: r.tipe,
    tanggal: r.tanggal,
    waktu: r.waktu,
    bahan: r.bahan,
    jumlah: Number(r.jumlah ?? 0),
    satuan: r.satuan,
    keterangan: r.keterangan,
  }));

  return { stok, batches, riwayat };
}
