// self-order-backend/src/models/menuModel.js

const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Nama menu wajib diisi"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "Deskripsi wajib diisi"],
    trim: true,
  },
  price: {
    type: Number,
    required: [true, "Harga wajib diisi"],
  },
  imageUrl: {
    type: String,
    required: [true, "URL Gambar wajib diisi"],
  },
  category: {
    type: String,
    required: [true, "Kategori wajib diisi"],
  },
  // --- FIELD BARU DITAMBAHKAN DI SINI ---
  isAvailable: {
    type: Boolean,
    default: true, // Defaultnya, semua menu baru akan langsung tersedia
  },
});

const Menu = mongoose.model("Menu", menuSchema);

module.exports = Menu;
