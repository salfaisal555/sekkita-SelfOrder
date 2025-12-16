// self-order-backend/src/controllers/orderController.js (Versi Lengkap Terakhir)

const Order = require("../models/orderModel");
const Menu = require("../models/menuModel");

// --- createOrder ---
const createOrder = async (req, res) => {
  try {
    const { customer, items, orderType } = req.body;
    if (!customer || !items || items.length === 0 || !orderType) {
      return res.status(400).json({
        message: "Data customer, items, dan tipe pesanan wajib diisi.",
      });
    }
    let subtotal = 0;
    const orderItemsPromises = items.map(async (item) => {
      if (!item._id) throw new Error("Item ID (_id) tidak ditemukan.");
      const menuItem = await Menu.findById(item._id);
      if (!menuItem)
        throw new Error(`Menu dengan ID ${item._id} tidak ditemukan.`);
      subtotal += menuItem.price * item.quantity;
      return {
        menuId: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
        notes: item.notes || "",
      };
    });
    const orderItems = await Promise.all(orderItemsPromises);
    const TAX_RATE = 0.1;
    const taxAmount = subtotal * TAX_RATE;
    const totalAmount = subtotal + taxAmount;
    const newOrder = new Order({
      customer,
      orderType,
      items: orderItems,
      totalAmount,
      status: "PENDING",
    });
    const savedOrder = await newOrder.save();
    console.log(
      `Order ${savedOrder._id} dibuat. Subtotal: ${subtotal}, Pajak: ${taxAmount}, Total: ${totalAmount}`
    );
    res.status(201).json({
      status: "success",
      message: "Pesanan berhasil dibuat.",
      data: { order: savedOrder },
    });
  } catch (err) {
    console.error("Error di createOrder:", err);
    res.status(500).json({
      status: "error",
      message: err.message || "Gagal membuat pesanan.",
    });
  }
};

// --- getAllOrders (Untuk Admin) ---
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res
      .status(200)
      .json({ status: "success", results: orders.length, data: { orders } });
  } catch (err) {
    console.error("Error di getAllOrders:", err); // Tambah log error
    res.status(500).json({
      status: "error",
      message: err.message || "Gagal mengambil semua pesanan.",
    });
  }
};

// --- updateOrderStatus (Untuk Admin) ---
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatus = ["PENDING", "PAID", "COMPLETED", "CANCELLED"];
    if (!validStatus.includes(status)) {
      return res.status(400).json({ message: "Status tidak valid." });
    }
    const updateData = { status: status };
    const currentOrder = await Order.findById(req.params.id);
    if (!currentOrder) {
      return res.status(404).json({ message: "Order tidak ditemukan." });
    }
    if (
      currentOrder.status === "PENDING" &&
      (status === "PAID" || status === "COMPLETED") &&
      !currentOrder.paymentMethod
    ) {
      updateData.paymentMethod = "CASH";
      console.log(`Order ${req.params.id} dicatat sebagai CASH.`);
    }
    const order = await Order.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({ status: "success", data: { order } });
  } catch (err) {
    console.error("Error di updateOrderStatus:", err); // Tambah log error
    res.status(400).json({
      status: "error",
      message: err.message || "Gagal update status.",
    });
  }
};

// --- getSalesReport (Untuk Admin) ---
const getSalesReport = async (req, res) => {
  console.log("--- Memulai getSalesReport ---"); // Log Awal
  try {
    console.log("Menerima query laporan:", req.query);
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      console.error("Error: startDate atau endDate kosong!", req.query);
      return res
        .status(400)
        .json({ message: "Tanggal awal dan tanggal akhir wajib diisi." });
    }

    console.log(
      `startDate (string): ${startDate}, endDate (string): ${endDate}`
    ); // Log String Tanggal

    // Konversi string tanggal (YYYY-MM-DD) menjadi objek Date
    const start = new Date(startDate);
    // Tambahkan T00:00:00.000Z agar dimulai tepat dari awal hari (UTC)
    const startUTC = new Date(`${startDate}T00:00:00.000Z`);
    // Tambahkan T23:59:59.999Z ke endDate agar mencakup seluruh hari itu (UTC)
    const endUTC = new Date(`${endDate}T23:59:59.999Z`);

    // Cek apakah hasil konversi valid
    if (isNaN(startUTC.getTime()) || isNaN(endUTC.getTime())) {
      console.error("Error: Format tanggal tidak valid setelah konversi!", {
        startDate,
        startUTC,
        endDate,
        endUTC,
      });
      return res.status(400).json({ message: "Format tanggal tidak valid." });
    }

    console.log(
      `startUTC (Date): ${startUTC.toISOString()}, endUTC (Date): ${endUTC.toISOString()}`
    ); // Log Objek Tanggal (UTC)

    // Query ke database
    console.log("Melakukan query ke database...");
    const completedOrders = await Order.find({
      status: "COMPLETED",
      createdAt: {
        $gte: startUTC, // Gunakan tanggal UTC
        $lte: endUTC, // Gunakan tanggal UTC
      },
    }).sort({ createdAt: 1 });
    console.log(
      `Query selesai. Ditemukan ${completedOrders.length} order completed.`
    ); // Log Hasil Query

    // Hitung total
    const totalRevenue = completedOrders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );
    const totalOrders = completedOrders.length;
    console.log(`Total Revenue: ${totalRevenue}, Total Orders: ${totalOrders}`); // Log Hasil Kalkulasi

    res.status(200).json({
      status: "success",
      data: {
        totalRevenue,
        totalOrders,
        orders: completedOrders,
      },
    });
    console.log("--- getSalesReport Selesai ---"); // Log Akhir
  } catch (err) {
    console.error("--- ERROR di getSalesReport ---"); // Log Error
    console.error("Error Object:", err);
    // Periksa apakah error berasal dari Mongoose (misal format query salah)
    if (err.name === "CastError") {
      res
        .status(400)
        .json({
          status: "error",
          message: `Parameter query tidak valid: ${err.message}`,
        });
    } else {
      res
        .status(500)
        .json({
          status: "error",
          message: err.message || "Gagal mengambil laporan.",
        });
    }
    console.error("--- AKHIR ERROR ---");
  }
};

// --- getOrderById (Untuk User Polling) ---
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order)
      return res.status(404).json({ message: "Order tidak ditemukan." });
    res.status(200).json({ status: "success", data: { order } });
  } catch (err) {
    if (err.kind === "ObjectId")
      return res.status(400).json({ message: "Format ID Order tidak valid." });
    console.error("Error di getOrderById:", err); // Tambah log error
    res.status(500).json({
      status: "error",
      message: err.message || "Gagal ambil detail order.",
    });
  }
};

// --- getOrderStatusById (Untuk User Polling - Opsional) ---
const getOrderStatusById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).select("status");
    if (!order)
      return res.status(404).json({ message: "Order tidak ditemukan." });
    res.status(200).json({ status: "success", data: { status: order.status } });
  } catch (err) {
    if (err.kind === "ObjectId")
      return res.status(400).json({ message: "Format ID Order tidak valid." });
    console.error("Error di getOrderStatusById:", err); // Tambah log error
    res.status(500).json({
      status: "error",
      message: err.message || "Gagal cek status order.",
    });
  }
};

// --- deleteOrder (Untuk Admin) ---
const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order)
      return res.status(404).json({ message: "Order tidak ditemukan." });
    if (order.status !== "CANCELLED") {
      return res
        .status(400)
        .json({ message: "Hanya order CANCELLED yang bisa dihapus." });
    }
    await Order.findByIdAndDelete(req.params.id);
    res.status(204).json({ status: "success", data: null });
  } catch (err) {
    if (err.kind === "ObjectId")
      return res.status(400).json({ message: "Format ID Order tidak valid." });
    console.error("Error di deleteOrder:", err); // Tambah log error
    res
      .status(500)
      .json({ status: "error", message: err.message || "Gagal hapus order." });
  }
};

// Ekspor semua
module.exports = {
  createOrder,
  getAllOrders,
  updateOrderStatus,
  getSalesReport,
  getOrderStatusById, // Jaga-jaga jika masih dipakai
  getOrderById,
  deleteOrder,
};
