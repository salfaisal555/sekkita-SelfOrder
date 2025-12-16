// self-order-backend/src/routes/paymentRoutes.js

const express = require("express");
const paymentController = require("../controllers/paymentController"); // Pastikan path controller benar
const router = express.Router();

// --- Rute untuk Frontend User ---
// POST /api/payments/charge-qris
// Endpoint yang dipanggil oleh PaymentPage.jsx untuk meminta pembuatan QRIS
// Rute ini PUBLIK karena customer belum login saat membuat order di awal
router.post("/charge-qris", paymentController.createQrisTransaction);

// --- Rute untuk Server Midtrans (Webhook) ---
// POST /api/payments/notification
// Endpoint yang akan dipanggil oleh server Midtrans secara otomatis
// saat status pembayaran berubah (misalnya berhasil, gagal, expire)
// Rute ini PUBLIK karena Midtrans yang memanggilnya, bukan user/admin kita
router.post("/notification", paymentController.handleNotification);

module.exports = router;
