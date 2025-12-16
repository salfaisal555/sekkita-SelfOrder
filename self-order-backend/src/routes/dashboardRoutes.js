// self-order-backend/src/routes/dashboardRoutes.js
const express = require("express");
const dashboardController = require("../controllers/dashboardController");
const authController = require("../controllers/authController");
const router = express.Router();

router.get(
  "/summary",
  authController.protect,
  dashboardController.getDashboardSummary
); // <-- Pastikan path '/summary' benar

module.exports = router;
