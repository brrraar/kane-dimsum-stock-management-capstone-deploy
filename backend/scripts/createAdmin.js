import dotenv from "dotenv";
import bcrypt from "bcrypt";
import db from "../src/config/database.js";

dotenv.config();

const createAdmin = async () => {
  const name = process.env.ADMIN_NAME;
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !username || !password) {
    throw new Error(
      "ADMIN_NAME, ADMIN_USERNAME, dan ADMIN_PASSWORD wajib diisi.",
    );
  }

  if (password.length < 5) {
    throw new Error("Password admin minimal 5 karakter.");
  }

  const [existing] = await db.execute(
    "SELECT id FROM users WHERE username = ? LIMIT 1",
    [username],
  );

  if (existing.length > 0) {
    throw new Error("Username sudah digunakan.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await db.execute(
    `INSERT INTO users (name, username, password, is_active)
     VALUES (?, ?, ?, TRUE)`,
    [name, username, hashedPassword],
  );

  process.stdout.write("Akun admin berhasil dibuat.\n");
};

try {
  await createAdmin();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
} finally {
  await db.end();
} 
