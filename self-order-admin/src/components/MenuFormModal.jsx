// self-order-admin/src/components/MenuFormModal.jsx

import { useState, useEffect } from "react";
import { Modal, Button, Form, FloatingLabel } from "react-bootstrap";

const defaultFormState = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  category: "",
  isAvailable: true, // <-- Tambahkan default
};

export const MenuFormModal = ({ show, onHide, onSave, initialData }) => {
  const [formData, setFormData] = useState(defaultFormState);
  const isEditMode = initialData != null;

  useEffect(() => {
    if (isEditMode) {
      setFormData(initialData);
    } else {
      setFormData(defaultFormState);
    }
  }, [initialData, show]);

  const handleChange = (e) => {
    const { id, value, type, checked } = e.target;
    // Ini menangani input teks DAN checkbox/switch
    const val = type === "checkbox" ? checked : value;
    setFormData((prev) => ({ ...prev, [id]: val }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData, initialData?._id);
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>
          {isEditMode ? "Edit Menu" : "Tambah Menu Baru"}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          {/* ... (Input untuk name, description, price, imageUrl, category tidak berubah) ... */}
          <FloatingLabel controlId="name" label="Nama Menu" className="mb-3">
            <Form.Control
              type="text"
              placeholder="Nama Menu"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </FloatingLabel>
          <FloatingLabel
            controlId="description"
            label="Deskripsi"
            className="mb-3"
          >
            <Form.Control
              as="textarea"
              placeholder="Deskripsi singkat"
              value={formData.description}
              onChange={handleChange}
              style={{ height: "100px" }}
              required
            />
          </FloatingLabel>
          <FloatingLabel controlId="price" label="Harga" className="mb-3">
            <Form.Control
              type="number"
              placeholder="Harga"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </FloatingLabel>
          <FloatingLabel
            controlId="imageUrl"
            label="URL Gambar"
            className="mb-3"
          >
            <Form.Control
              type="text"
              placeholder="https://..."
              value={formData.imageUrl}
              onChange={handleChange}
              required
            />
          </FloatingLabel>
          <FloatingLabel controlId="category" label="Kategori" className="mb-3">
            <Form.Control
              type="text"
              placeholder="Contoh: Makanan, Minuman"
              value={formData.category}
              onChange={handleChange}
              required
            />
          </FloatingLabel>

          {/* --- TOMBOL SWITCH BARU DITAMBAHKAN DI SINI --- */}
          <Form.Check
            type="switch"
            id="isAvailable"
            label="Menu Tersedia"
            checked={formData.isAvailable}
            onChange={handleChange}
            className="mb-3 fs-5"
          />
          {/* ------------------------------------------ */}

          <div className="d-flex justify-content-end">
            <Button variant="secondary" onClick={onHide} className="me-2">
              Batal
            </Button>
            <Button variant="primary" type="submit">
              Simpan
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};
