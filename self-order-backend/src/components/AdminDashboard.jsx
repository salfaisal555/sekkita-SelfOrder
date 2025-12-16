import { useState, useEffect } from "react";
import {
  Container,
  Table,
  Button,
  Spinner,
  Alert,
  Image,
} from "react-bootstrap";

// PASTIKAN ANDA SUDAH MENJALANKAN: npm install react-bootstrap-icons
// Error sebelumnya terjadi karena package ini mungkin belum ter-install.
import { PencilSquare, Trash, PlusCircle } from "react-bootstrap-icons";
import { MenuFormModal } from "./MenuFormModal"; // Impor komponen modal baru

export const AdminDashboard = () => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk mengontrol modal tambah menu
  const [showAddModal, setShowAddModal] = useState(false);

  // Fungsi untuk mengambil data menu
  const fetchMenus = () => {
    fetch("http://localhost:3001/api/menus")
      .then((response) => {
        if (!response.ok) throw new Error("Gagal memuat data menu");
        return response.json();
      })
      .then((data) => setMenus(data.data.menus))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMenus(); // Panggil fungsi saat komponen pertama kali dimuat
  }, []);

  // Fungsi untuk menangani penambahan menu baru
  const handleAddMenu = (menuData) => {
    fetch("http://localhost:3001/api/menus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(menuData),
    })
      .then((response) => {
        if (!response.ok) throw new Error("Gagal menambahkan menu");
        setShowAddModal(false); // Tutup modal jika berhasil
        fetchMenus(); // Ambil ulang data menu untuk menampilkan item baru
      })
      .catch((err) => {
        // Di aplikasi nyata, tampilkan error ini ke user
        console.error(err);
        setError(err.message);
      });
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );

  return (
    <>
      <Container className="mt-4">
        {error && (
          <Alert variant="danger" onClose={() => setError(null)} dismissible>
            {error}
          </Alert>
        )}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h1>Manajemen Menu</h1>
          <Button variant="primary" onClick={() => setShowAddModal(true)}>
            <PlusCircle className="me-2" />
            Tambah Menu
          </Button>
        </div>

        <Table striped bordered hover responsive>
          <thead>{/* ... header tabel tidak berubah ... */}</thead>
          <tbody>
            {menus.map((menu) => (
              <tr key={menu._id}>
                <td>
                  <Image
                    src={menu.imageUrl}
                    thumbnail
                    style={{ width: "80px" }}
                  />
                </td>
                <td>{menu.name}</td>
                <td>{menu.description}</td>
                <td>{menu.category}</td>
                <td>Rp {menu.price.toLocaleString("id-ID")}</td>
                <td>
                  <Button variant="outline-warning" size="sm" className="me-2">
                    <PencilSquare />
                  </Button>
                  <Button variant="outline-danger" size="sm">
                    <Trash />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Container>

      {/* Render komponen modal */}
      <MenuFormModal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        onSave={handleAddMenu}
      />
    </>
  );
};
