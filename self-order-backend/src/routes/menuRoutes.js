// self-order-backend/src/routes/menuRoutes.js

const express = require("express");
const router = express.Router();
const menuController = require("../controllers/menuController");
const authController = require("../controllers/authController");

// Rute ini tetap PUBLIK
router.get("/", menuController.getAllMenus);

// Rute ini DIPROTEKSI (harus login admin)
router.post("/", authController.protect, menuController.createMenu);

// --- RUTE BARU DITAMBAHKAN DI SINI ---
// Kita pakai PATCH karena ini hanya update sebagian kecil data
router.patch(
  "/:id/toggle",
  authController.protect,
  menuController.toggleAvailability
);
// ------------------------------------

// Rute ini juga DIPROTEKSI
router
  .route("/:id")
  .put(authController.protect, menuController.updateMenu)
  .delete(authController.protect, menuController.deleteMenu);

module.exports = router;
