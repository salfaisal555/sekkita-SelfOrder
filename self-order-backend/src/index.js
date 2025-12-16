// self-order-backend/src/index.js

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

// --- PASTIKAN SEMUA ROUTE DI-IMPORT ---
const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes"); // <-- BARIS INI WAJIB ADA

const app = express();
const PORT = process.env.PORT || 3001;
const dbUrl = process.env.DATABASE_URL;

mongoose
  .connect(dbUrl)
  .then(() => console.log("Berhasil terhubung ke MongoDB Atlas."))
  .catch((err) => console.error("Error koneksi database:", err));

app.use(cors());
app.use(express.json());

// --- SEMUA ROUTE DIGUNAKAN DI SINI ---
app.use("/api/auth", authRoutes);
app.use("/api/menus", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/dashboard", dashboardRoutes); // <-- Baris ini sekarang sudah benar

app.get("/", (req, res) => {
  res.send("Selamat datang di API Self-Order Resto!");
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
