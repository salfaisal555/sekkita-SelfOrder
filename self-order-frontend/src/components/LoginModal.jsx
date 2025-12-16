// self-order-frontend/src/components/LoginModal.jsx

import { useState } from "react";
import {
  Modal,
  Button,
  Form,
  FloatingLabel,
  Image,
  Alert,
  Spinner,
} from "react-bootstrap"; // Tambah Image & Alert

export const LoginModal = ({ show, onLogin }) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState(""); // State untuk validasi sederhana
  const [loading, setLoading] = useState(false); // State untuk loading

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(""); // Reset error

    // Validasi sederhana (contoh: nomor HP minimal 10 digit)
    if (name.trim().length < 3) {
      setError("Nama minimal 3 karakter.");
      return;
    }
    if (!/^\d{10,}$/.test(phone)) {
      setError("Nomor HP tidak valid (minimal 10 digit angka).");
      return;
    }

    setLoading(true); // Mulai loading

    // Simulasikan delay (jika perlu, bisa dihapus)
    setTimeout(() => {
      onLogin({ name, phone });
      setLoading(false); // Selesai loading
    }, 500); // Delay 0.5 detik
  };

  // Tutup modal secara manual (opsional, jika ingin tombol Batal)
  // const handleClose = () => {
  //   // Jika Anda ingin mengizinkan penutupan, Anda perlu prop onHide dari App.jsx
  //   console.log("Modal ditutup");
  // }

  return (
    <Modal
      show={show}
      // onHide={handleClose} // Aktifkan jika ingin bisa ditutup
      backdrop="static" // Tidak bisa ditutup dengan klik di luar
      keyboard={false} // Tidak bisa ditutup dengan tombol Esc
      centered // Tampil di tengah layar
      dialogClassName="modal-dialog-scrollable" // Agar bisa scroll jika konten panjang di HP kecil
    >
      <Modal.Body className="p-4 text-center">
        {/* Logo Resto */}
        <Image
          src="https://iili.io/KUXKHxe.png" // Ganti dengan URL logo Anda
          className="mb-3"
          style={{ width: "70px", height: "70px" }}
        />

        <h4 className="fw-bold mb-2">Selamat Datang!</h4>
        <p className="text-muted mb-4">
          Masukkan nama & nomor HP Anda untuk mulai memesan.
        </p>

        {/* Tampilkan Error jika ada */}
        {error && (
          <Alert variant="danger" className="text-start small">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <FloatingLabel
            controlId="floatingName"
            label="Nama Anda"
            className="mb-3 text-start" // text-start agar label rata kiri
          >
            <Form.Control
              type="text"
              placeholder="Nama Anda"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading} // Disable saat loading
            />
          </FloatingLabel>

          <FloatingLabel
            controlId="floatingPhone"
            label="Nomor HP (Contoh: 0812...)"
            className="mb-4 text-start"
          >
            <Form.Control
              type="tel" // Keyboard nomor di HP
              placeholder="Nomor HP"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              disabled={loading}
            />
          </FloatingLabel>

          <Button
            variant="primary" // Otomatis pakai warna ungu dari index.css
            type="submit"
            className="w-100 py-2 fw-bold"
            disabled={loading} // Disable saat loading
          >
            {loading ? (
              <Spinner
                as="span"
                animation="border"
                size="sm"
                role="status"
                aria-hidden="true"
                className="me-2"
              />
            ) : null}
            {loading ? "Memproses..." : "Mulai Memesan"}
          </Button>
        </Form>
        {/* Tombol Batal Opsional */}
        {/* <Button variant="link" className="mt-2 text-muted" onClick={handleClose} disabled={loading}>Batal</Button> */}
      </Modal.Body>
    </Modal>
  );
};
