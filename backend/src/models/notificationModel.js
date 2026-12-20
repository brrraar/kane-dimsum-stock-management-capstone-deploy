import db from "../config/database.js";

const notificationModel = {
  async getCurrentNotifications() {
    const [materials] = await db.execute(`
      SELECT
        m.id,
        m.material_code,
        m.name,
        m.unit,
        m.minimum_stock,
        COALESCE(
          SUM(
            CASE
              WHEN b.expiry_date IS NULL
                OR b.expiry_date >= CURDATE()
              THEN b.remaining_quantity
              ELSE 0
            END
          ),
          0
        ) AS current_stock
      FROM materials m
      LEFT JOIN stock_batches b
        ON b.material_id = m.id
        AND b.remaining_quantity > 0
      WHERE m.is_active = TRUE
      GROUP BY
        m.id,
        m.material_code,
        m.name,
        m.unit,
        m.minimum_stock
    `);

    const notifications = [];

    for (const material of materials) {
      const stock = Number(material.current_stock || 0);
      const minimum = Number(material.minimum_stock || 0);

      if (stock <= 0) {
        notifications.push({
          id: `OUT_OF_STOCK-${material.id}`,
          type: "OUT_OF_STOCK",
          title: "Stok Habis",
          message: `${material.name} sudah habis.`,
          materialId: material.id,
          materialCode: material.material_code,
        });
      } else if (stock <= minimum) {
        notifications.push({
          id: `LOW_STOCK-${material.id}`,
          type: "LOW_STOCK",
          title: "Stok Menipis",
          message: `${material.name} tersisa ${stock} ${material.unit}. Batas minimum ${minimum} ${material.unit}.`,
          materialId: material.id,
          materialCode: material.material_code,
        });
      }
    }

    const [batches] = await db.execute(`
      SELECT
        b.id AS batch_id,
        b.batch_code,
        b.expiry_date,
        b.remaining_quantity,
        m.id AS material_id,
        m.material_code,
        m.name,
        m.unit,
        CASE
          WHEN b.expiry_date < CURDATE() THEN 'EXPIRED'
          ELSE 'EXPIRING'
        END AS notification_type,
        DATEDIFF(b.expiry_date, CURDATE()) AS days_remaining
      FROM stock_batches b
      INNER JOIN materials m
        ON m.id = b.material_id
      WHERE m.is_active = TRUE
        AND b.remaining_quantity > 0
        AND b.expiry_date IS NOT NULL
        AND b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY)
      ORDER BY b.expiry_date ASC
    `);

    for (const batch of batches) {
      const expired = batch.notification_type === "EXPIRED";
      const days = Number(batch.days_remaining);

      notifications.push({
        id: `${batch.notification_type}-${batch.batch_id}`,
        type: batch.notification_type,
        title: expired ? "Sudah Kedaluwarsa" : "Mendekati Kedaluwarsa",
        message: expired
          ? `${batch.name} pada batch ${batch.batch_code} sudah kedaluwarsa.`
          : `${batch.name} pada batch ${batch.batch_code} akan kedaluwarsa dalam ${days} hari.`,
        materialId: batch.material_id,
        materialCode: batch.material_code,
        batchId: batch.batch_id,
        expiryDate: batch.expiry_date,
      });
    }

    return notifications;
  },

  async findReadNotifications(userId) {
    const [rows] = await db.execute(
      `SELECT notification_key
       FROM notification_reads
       WHERE user_id = ?`,
      [userId],
    );

    return new Set(rows.map((row) => row.notification_key));
  },

  async getAll(userId) {
    const [notifications, readNotifications] = await Promise.all([
      this.getCurrentNotifications(),
      this.findReadNotifications(userId),
    ]);

    return notifications.map((item) => ({
      ...item,
      read: readNotifications.has(item.id),
      time: "Kondisi stok saat ini",
    }));
  },

  async markAsRead(userId, notificationKey) {
    await db.execute(
      `INSERT INTO notification_reads (user_id, notification_key)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE read_at = CURRENT_TIMESTAMP`,
      [userId, notificationKey],
    );
  },

  async markAllAsRead(userId) {
    const notifications = await this.getCurrentNotifications();

    if (notifications.length === 0) return;

    const values = notifications.map(() => "(?, ?)").join(", ");
    const params = notifications.flatMap((item) => [userId, item.id]);

    await db.execute(
      `INSERT INTO notification_reads (user_id, notification_key)
       VALUES ${values}
       ON DUPLICATE KEY UPDATE read_at = CURRENT_TIMESTAMP`,
      params,
    );
  },
};

export default notificationModel;
