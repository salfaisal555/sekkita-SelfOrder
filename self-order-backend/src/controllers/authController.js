const jwt = require("jsonwebtoken");
const Admin = require("../models/adminModel");

// Fungsi untuk membuat token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// Fungsi untuk LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1) Cek apakah email dan password ada
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Mohon masukkan email dan password." });
    }

    // 2) Cek apakah admin ada & password benar
    const admin = await Admin.findOne({ email }).select("+password");
    if (!admin || !(await admin.correctPassword(password, admin.password))) {
      return res.status(401).json({ message: "Email atau password salah." });
    }

    // 3) Jika semua benar, kirim token ke client
    const token = signToken(admin._id);
    res.status(200).json({
      status: "success",
      token,
    });
  } catch (err) {
    res.status(500).json({ message: "Terjadi kesalahan pada server." });
  }
};

// Fungsi untuk MELINDUNGI Rute (Middleware)
exports.protect = async (req, res, next) => {
  // 1) Ambil token dan cek apakah ada
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res
      .status(401)
      .json({
        message: "Anda belum login. Silakan login untuk mendapatkan akses.",
      });
  }

  // 2) Verifikasi token
  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);

    // 3) Cek apakah admin masih ada
    const currentAdmin = await Admin.findById(decoded.id);
    if (!currentAdmin) {
      return res
        .status(401)
        .json({ message: "Admin pemilik token ini sudah tidak ada." });
    }

    // Berikan akses ke rute yang diproteksi
    req.admin = currentAdmin;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token tidak valid." });
  }
};
