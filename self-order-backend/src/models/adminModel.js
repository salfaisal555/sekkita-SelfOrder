const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const adminSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, "Email wajib diisi"],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, "Password wajib diisi"],
    minlength: 6,
    select: false, // Password tidak akan ikut terkirim saat query data admin
  },
});

// Enkripsi password SEBELUM disimpan ke database
adminSchema.pre("save", async function (next) {
  // Hanya jalankan fungsi ini jika password dimodifikasi
  if (!this.isModified("password")) return next();

  // Hash password dengan "cost" 12
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Method untuk membandingkan password yang diinput dengan yang ada di database
adminSchema.methods.correctPassword = async function (
  candidatePassword,
  userPassword
) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

const Admin = mongoose.model("Admin", adminSchema);

module.exports = Admin;
