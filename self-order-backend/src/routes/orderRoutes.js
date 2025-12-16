// self-order-backend/src/routes/orderRoutes.js (Urutan Diperbaiki)

const express = require("express");
const orderController = require("../controllers/orderController");
const authController = require("../controllers/authController");
const router = express.Router();

// --- Rute PUBLIK ---
router.post("/", orderController.createOrder); // Buat order
router.get("/:id/status", orderController.getOrderStatusById); // Cek status (publik)

// --- Rute ADMIN (DIPROTEKSI) ---

// GET /api/orders/sales-report (Harus SEBELUM /:id)
router.get(
  "/sales-report",
  authController.protect, // <-- AKTIFKAN KEMBALI PROTEKSI
  orderController.getSalesReport
);

// GET /api/orders/ (SEMUA ORDER - Admin)
router.get(
  "/", // Path ini bisa bentrok jika GET /:id (publik) ada di bawahnya, tapi middleware protect membedakan
  authController.protect,
  orderController.getAllOrders
);

// GET /api/orders/:id (DETAIL ORDER - Publik/User)
// Sebaiknya taruh setelah rute admin yang lebih spesifik
router.get("/:id", orderController.getOrderById);

// PATCH /api/orders/:id/status (UPDATE STATUS - Admin)
router.patch(
  "/:id/status",
  authController.protect,
  orderController.updateOrderStatus
);

// DELETE /api/orders/:id (HAPUS ORDER - Admin)
router.delete("/:id", authController.protect, orderController.deleteOrder);

module.exports = router;
