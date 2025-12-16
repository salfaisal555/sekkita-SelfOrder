// self-order-backend/src/controllers/paymentController.js (Dengan Logging)

const midtransClient = require("midtrans-client");
const Order = require("../models/orderModel");

if (!process.env.MIDTRANS_SERVER_KEY || !process.env.MIDTRANS_CLIENT_KEY) {
  console.error("FATAL ERROR: Kunci API Midtrans tidak ditemukan di .env!");
}

let coreApi = new midtransClient.CoreApi({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

// --- Fungsi Pembuatan QRIS ---
exports.createQrisTransaction = async (req, res) => {
  try {
    const { orderId } = req.body;
    console.log(`Menerima permintaan QRIS untuk Order ID: ${orderId}`); // Log 1

    if (!orderId) {
      return res.status(400).json({ message: "Order ID wajib diisi." });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      console.error(`Error: Order ${orderId} tidak ditemukan.`); // Log Error
      return res.status(404).json({ message: "Order tidak ditemukan" });
    }
    console.log(
      `Order ${orderId} ditemukan. Status: ${order.status}, Total: ${order.totalAmount}`
    ); // Log 2

    if (order.status !== "PENDING") {
      return res.status(400).json({ message: `Order sudah ${order.status}.` });
    }
    if (!order.totalAmount || order.totalAmount <= 0) {
      console.error(
        `Error: Order ${orderId} memiliki totalAmount tidak valid: ${order.totalAmount}`
      ); // Log Error
      return res.status(400).json({ message: "Total pesanan tidak valid." });
    }

    let parameter = {
      payment_type: "qris",
      transaction_details: {
        order_id: order._id.toString(),
        gross_amount: order.totalAmount,
      },
      customer_details: {
        first_name: order.customer.name,
        phone: order.customer.phone,
      },
      qris: { acquirer: "gopay" },
    };

    console.log(
      `Mengirim request charge ke Midtrans untuk Order ID: ${order._id}`
    ); // Log 3

    const chargeResponse = await coreApi.charge(parameter);
    console.log("Respon Midtrans Charge diterima."); // Log 4

    const qrCodeAction = chargeResponse.actions?.find(
      (action) => action.name === "generate-qr-code"
    );

    if (!qrCodeAction || !qrCodeAction.url) {
      console.error(
        "Error: URL QR Code tidak ditemukan di respon Midtrans:",
        chargeResponse
      );
      throw new Error("Gagal mendapatkan URL QR Code dari Midtrans.");
    }
    const qrCodeUrl = qrCodeAction.url;
    console.log(`URL QR Code didapatkan untuk Order ID: ${order._id}`); // Log 5

    res.status(200).json({
      status: "success",
      message: "QRIS berhasil dibuat",
      qrCodeUrl: qrCodeUrl,
    });
  } catch (error) {
    console.error("--- ERROR di createQrisTransaction ---"); // Log Error Penting
    console.error("Error Object:", error);
    let errorMessage = "Terjadi kesalahan internal.";
    if (error.ApiResponse) {
      if (Array.isArray(error.ApiResponse.error_messages)) {
        errorMessage = error.ApiResponse.error_messages.join(", ");
      } else if (error.ApiResponse.status_message) {
        errorMessage = `Midtrans Error (${error.ApiResponse.status_code}): ${error.ApiResponse.status_message}`;
      } else {
        errorMessage = JSON.stringify(error.ApiResponse);
      }
    } else if (error.message) {
      errorMessage = error.message;
    }
    console.error("Pesan Error Spesifik:", errorMessage);
    console.error("--- AKHIR ERROR ---");
    const statusCode = error.httpStatusCode
      ? parseInt(error.httpStatusCode)
      : 500;
    res
      .status(statusCode)
      .json({ message: "Gagal membuat QRIS", error: errorMessage });
  }
};

// --- Fungsi Notifikasi (Tidak berubah) ---
exports.handleNotification = async (req, res) => {
  console.log("--- NOTIFIKASI MIDTRANS DITERIMA ---");
  console.log("Body Notifikasi Mentah:", JSON.stringify(req.body, null, 2));
  try {
    const notificationJson = req.body;
    console.log("Memverifikasi notifikasi...");
    const statusResponse = await coreApi.transaction.notification(
      notificationJson
    );
    console.log("Hasil Verifikasi Midtrans:", statusResponse);
    let orderId = statusResponse.order_id;
    let transactionStatus = statusResponse.transaction_status;
    let fraudStatus = statusResponse.fraud_status;
    let paymentType = statusResponse.payment_type || "UNKNOWN"; // Default jika tipe tidak ada
    console.log(
      `Notifikasi untuk Order ID: ${orderId}, Status: ${transactionStatus}, Fraud: ${fraudStatus}, Tipe: ${paymentType}`
    );
    console.log("Mencoba update status order di database...");
    let updateData = {};
    let orderFound = false;
    if (transactionStatus == "capture" || transactionStatus == "settlement") {
      if (fraudStatus == "accept") {
        console.log(`Status: Sukses & Aman. Update ke PAID.`);
        // Perbaiki: Gunakan paymentType dari notifikasi
        updateData = {
          status: "PAID",
          paymentMethod: paymentType.toUpperCase(),
        };
        const updatedOrder = await Order.findByIdAndUpdate(orderId, updateData);
        if (updatedOrder) orderFound = true;
        console.log(
          `Hasil update PAID untuk ${orderId}:`,
          updatedOrder ? "OK" : "Order tidak ditemukan"
        );
      } else {
        console.log(
          `Status: Sukses tapi Fraud (${fraudStatus}). Tidak update.`
        );
      }
    } else if (
      transactionStatus == "deny" ||
      transactionStatus == "expire" ||
      transactionStatus == "cancel"
    ) {
      console.log(`Status: Gagal/Expire/Cancel. Update ke CANCELLED.`);
      updateData = { status: "CANCELLED" };
      const updatedOrder = await Order.findByIdAndUpdate(orderId, updateData);
      if (updatedOrder) orderFound = true;
      console.log(
        `Hasil update CANCELLED untuk ${orderId}:`,
        updatedOrder ? "OK" : "Order tidak ditemukan"
      );
    } else {
      console.log(`Status Transaksi (${transactionStatus}) tidak ditangani.`);
    }
    if (!orderFound && Object.keys(updateData).length > 0) {
      console.warn(
        `Peringatan: Mencoba update order ${orderId} tapi tidak ditemukan.`
      );
    }
    console.log("Mengirim respon 200 OK ke Midtrans.");
    res.status(200).json({ message: "Notifikasi berhasil diproses" });
    console.log("--- AKHIR PROSES NOTIFIKASI ---");
  } catch (error) {
    console.error("--- ERROR di handleNotification ---");
    console.error("Error Object:", error);
    const errorMessage = error.ApiResponse
      ? JSON.stringify(error.ApiResponse)
      : error.message;
    console.error("Pesan Error Spesifik:", errorMessage);
    console.error("--- AKHIR ERROR ---");
    res
      .status(500)
      .json({ message: "Error memproses notifikasi", error: errorMessage });
  }
};
