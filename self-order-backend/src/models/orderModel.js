// self-order-backend/src/models/orderModel.js

const mongoose = require("mongoose");

// Skema item pesanan (tanpa perubahan di sini)
const orderItemSchema = new mongoose.Schema({
  menuId: { type: mongoose.Schema.Types.ObjectId, ref: "Menu", required: true },
  name: String,
  price: Number,
  quantity: { type: Number, required: true, min: 1 },
  notes: { type: String, trim: true, default: "" }, // Notes masih ada di model, tapi tidak wajib
});

// Skema pesanan utama
const orderSchema = new mongoose.Schema({
  customer: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
  },
  // PASTIkan tableNumber sudah TIDAK ADA di sini
  orderType: {
    type: String,
    enum: ["Dine In", "Take Away"],
    required: true,
  },
  items: [orderItemSchema],
  totalAmount: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["PENDING", "PAID", "COMPLETED", "CANCELLED"],
    default: "PENDING",
  },
  paymentMethod: {
    type: String,
    enum: ["QRIS", "CASH"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Order = mongoose.model("Order", orderSchema);
module.exports = Order;
