const mongoose = require("mongoose");
const Admin = require("./src/models/adminModel");
require("dotenv").config(); // Pastikan ini ada untuk membaca .env

const dbUrl = process.env.DATABASE_URL;

const createAdmin = async () => {
  if (!dbUrl) {
    console.error("Error: DATABASE_URL tidak ditemukan di file .env");
    process.exit(1);
  }

  console.log("Menghubungkan ke database...");
  try {
    await mongoose.connect(dbUrl);
    console.log("Berhasil terhubung ke MongoDB Atlas.");

    const email = "admin@resto.com";
    const password = "password123";

    // 1. Hapus admin lama (yang datanya salah) jika ada
    await Admin.deleteMany({ email: email });
    console.log("Admin lama (jika ada) telah dihapus.");

    // 2. Buat admin baru (ini akan MENJALANKAN skrip enkripsi)
    await Admin.create({
      email: email,
      password: password,
    });
    console.log("-------------------------------------------");
    console.log("✅ Admin baru berhasil dibuat!");
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    console.log("-------------------------------------------");
  } catch (err) {
    console.error("Terjadi kesalahan:", err.message);
  } finally {
    // 3. Tutup koneksi
    await mongoose.connection.close();
    console.log("Koneksi database ditutup.");
  }
};

// Jalankan fungsinya
createAdmin();
