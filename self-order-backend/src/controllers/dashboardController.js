// self-order-backend/src/controllers/dashboardController.js

const Order = require("../models/orderModel");

// Fungsi helper untuk mendapatkan awal dan akhir hari
const getStartOfDay = (date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
};
const getEndOfDay = (date) => {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return end;
};

exports.getDashboardSummary = async (req, res) => {
  try {
    const today = new Date();
    const startOfToday = getStartOfDay(today);
    const endOfToday = getEndOfDay(today);

    // 1. Hitung Pendapatan Hari Ini (Hanya COMPLETED)
    const todaysCompletedOrders = await Order.find({
      status: "COMPLETED",
      createdAt: { $gte: startOfToday, $lte: endOfToday },
    });
    const todaysRevenue = todaysCompletedOrders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    // 2. Hitung Total Pesanan Hari Ini (Semua status kecuali CANCELLED mungkin?)
    // Atau bisa juga semua status termasuk CANCELLED, tergantung definisi 'pesanan hari ini'
    const todaysTotalOrders = await Order.countDocuments({
      createdAt: { $gte: startOfToday, $lte: endOfToday },
      // Anda bisa filter status di sini jika perlu, misal:
      // status: { $ne: 'CANCELLED' } // Tidak menghitung yang batal
    });

    // 3. Data Grafik Penjualan (7 Hari Terakhir)
    const salesData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const start = getStartOfDay(date);
      const end = getEndOfDay(date);

      const dailyCompletedOrders = await Order.find({
        status: "COMPLETED",
        createdAt: { $gte: start, $lte: end },
      });
      const dailyRevenue = dailyCompletedOrders.reduce(
        (sum, order) => sum + order.totalAmount,
        0
      );

      salesData.push({
        date: start.toLocaleDateString("id-ID", {
          weekday: "short",
          day: "numeric",
          month: "short",
        }), // Format tanggal
        revenue: dailyRevenue,
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        todaysRevenue,
        todaysTotalOrders,
        last7DaysSales: salesData,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};
