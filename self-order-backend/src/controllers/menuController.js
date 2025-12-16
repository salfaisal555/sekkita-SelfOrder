// self-order-backend/src/controllers/menuController.js

const Menu = require("../models/menuModel");

// READ all menus (sudah ada)
const getAllMenus = async (req, res) => {
  try {
    const menus = await Menu.find();
    res.status(200).json({
      status: "success",
      results: menus.length,
      data: { menus },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// CREATE a new menu item (sudah ada)
const createMenu = async (req, res) => {
  try {
    const newMenu = await Menu.create(req.body);
    res.status(201).json({
      status: "success",
      data: { menu: newMenu },
    });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
};

// UPDATE an existing menu item (sudah ada)
const updateMenu = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!menu) {
      return res
        .status(404)
        .json({ status: "error", message: "Menu tidak ditemukan" });
    }
    res.status(200).json({
      status: "success",
      data: { menu },
    });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
};

// DELETE a menu item (sudah ada)
const deleteMenu = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndDelete(req.params.id);
    if (!menu) {
      return res
        .status(404)
        .json({ status: "error", message: "Menu tidak ditemukan" });
    }
    res.status(204).json({
      status: "success",
      data: null,
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// --- INI FUNGSI YANG HILANG DARI LANGKAH SEBELUMNYA ---
const toggleAvailability = async (req, res) => {
  try {
    // 1. Cari menu
    const menu = await Menu.findById(req.params.id);
    if (!menu) {
      return res
        .status(404)
        .json({ status: "error", message: "Menu tidak ditemukan" });
    }

    // 2. Balik statusnya
    menu.isAvailable = !menu.isAvailable;

    // 3. Simpan perubahan
    await menu.save();

    res.status(200).json({
      status: "success",
      data: { menu },
    });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
};
// --- AKHIR FUNGSI YANG HILANG ---

// Ekspor semua fungsi
module.exports = {
  getAllMenus,
  createMenu,
  updateMenu,
  deleteMenu,
  toggleAvailability, // <-- Baris ini sekarang sudah benar
};
