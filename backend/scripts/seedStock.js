import db from "../src/config/database.js";

const seed = async () => {
  const conn = await db.getConnection();
  await conn.beginTransaction();
  try {
    await conn.query("DELETE FROM stock_opname_details");
    await conn.query("DELETE FROM stock_opnames");
    await conn.query("DELETE FROM stock_transaction_details");
    await conn.query("DELETE FROM stock_batches");
    await conn.query("DELETE FROM stock_transactions");

    const items = [
      {
        id: 24,
        name: "Ayam Giling",
        unit: "kg",
        inQty: 50,
        outQty: 28,
        supplier: "PT Ayam Segar Abadi",
        purpose: "Produksi Dimsum Ayam & Mentai",
      },
      {
        id: 25,
        name: "Minyak Wijen",
        unit: "liter",
        inQty: 35,
        outQty: 10,
        supplier: "CV Sumber Minyak",
        purpose: "Bumbu Adonan Dimsum",
      },
      {
        id: 28,
        name: "Kulit Dimsum",
        unit: "kg",
        inQty: 60,
        outQty: 42,
        supplier: "Toko Kulit Jaya",
        purpose: "Produksi Harian Dimsum",
      },
      {
        id: 29,
        name: "Saus Mentai",
        unit: "liter",
        inQty: 70,
        outQty: 15,
        supplier: "PT Saus Nusantara",
        purpose: "Topping Dimsum Mentai",
      },
      {
        id: 30,
        name: "anjay",
        unit: "kg",
        inQty: 5,
        outQty: 1,
        supplier: "Supplier Umum",
        purpose: "Pemakaian Dapur",
      },
    ];

    const batchMap = {};
    let idx = 1;
    for (const it of items) {
      const codeIn = `IN-202612-${String(idx).padStart(3, "0")}`;
      const [resIn] = await conn.execute(
        `INSERT INTO stock_transactions
          (transaction_code, transaction_type, transaction_date, transaction_time, notes, supplier, user_id)
         VALUES (?, 'STOCK_IN', '2026-12-10 09:00:00', '09:00:00', ?, ?, 4)`,
        [codeIn, `Restock awal ${it.name}`, it.supplier],
      );
      const txInId = resIn.insertId;
      const batchCode = `BATCH-202612-${String(idx).padStart(3, "0")}`;
      const rem = it.inQty - it.outQty;
      const [resB] = await conn.execute(
        `INSERT INTO stock_batches
          (batch_code, material_id, source_transaction_id, batch_date, expiry_date, initial_quantity, remaining_quantity)
         VALUES (?, ?, ?, '2026-12-10', '2027-01-10', ?, ?)`,
        [batchCode, it.id, txInId, it.inQty, rem],
      );
      const batchId = resB.insertId;
      batchMap[it.id] = { batchId, rem };

      await conn.execute(
        `INSERT INTO stock_transaction_details
          (transaction_id, material_id, batch_id, quantity, unit, notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [txInId, it.id, batchId, it.inQty, it.unit, `Penerimaan ${it.name}`],
      );

      const codeOut = `OUT-202612-${String(idx).padStart(3, "0")}`;
      const [resOut] = await conn.execute(
        `INSERT INTO stock_transactions
          (transaction_code, transaction_type, transaction_date, transaction_time, notes, supplier, user_id)
         VALUES (?, 'STOCK_OUT', '2026-12-12 14:30:00', '14:30:00', ?, NULL, 4)`,
        [codeOut, it.purpose],
      );
      await conn.execute(
        `INSERT INTO stock_transaction_details
          (transaction_id, material_id, batch_id, quantity, unit, notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [resOut.insertId, it.id, batchId, it.outQty, it.unit, it.purpose],
      );
      idx++;
    }

    const [resOpn] = await conn.execute(
      `INSERT INTO stock_opnames
        (opname_code, opname_date, notes, status, user_id, officer_name, confirmed_at)
       VALUES ('OPN-202612-001', '2026-12-13 08:00:00', 'Stok opname mingguan dapur', 'CONFIRMED', 4, 'Admin Kane Dimsum', '2026-12-13 08:30:00')`,
    );
    const opnId = resOpn.insertId;
    for (const it of items) {
      const sysQty = batchMap[it.id].rem;
      await conn.execute(
        `INSERT INTO stock_opname_details
          (opname_id, material_id, system_quantity, physical_quantity, difference_quantity, unit, notes)
         VALUES (?, ?, ?, ?, 0, ?, 'Sesuai fisik')`,
        [opnId, it.id, sysQty, sysQty, it.unit],
      );
    }

    await conn.commit();
    console.log("Seeded 5 batches, 5 STOCK_IN, 5 STOCK_OUT, 1 CONFIRMED opname!");
  } catch (e) {
    await conn.rollback();
    console.error("Seed error:", e);
    process.exitCode = 1;
  } finally {
    conn.release();
    await db.end();
  }
};

seed(); 
