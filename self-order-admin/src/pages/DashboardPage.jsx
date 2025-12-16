// self-order-admin/src/pages/DashboardPage.jsx

import { useState, useEffect } from "react";
import {
  Container,
  Table,
  Button,
  Spinner,
  Alert,
  Image,
  Form,
} from "react-bootstrap"; // <-- Tambah Form
import { PencilSquare, Trash, PlusCircle } from "react-bootstrap-icons";
import axios from "axios";

import { MenuFormModal } from "../components/MenuFormModal";
import { DeleteConfirmationModal } from "../components/DeleteConfirmationModal";

export const DashboardPage = ({ token }) => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [deletingMenu, setDeletingMenu] = useState(null);

  const API_URL_PUBLIC = "https://api.sekkita.my.id/api/menus";
  const API_URL_SECURE = "https://api.sekkita.my.id/api";

  const api = axios.create({
    baseURL: API_URL_SECURE,
    headers: { Authorization: `Bearer ${token}` },
  });

  const fetchMenus = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(API_URL_PUBLIC);
      // Urutkan data, yang tidak tersedia taruh di bawah
      const sortedMenus = response.data.data.menus.sort(
        (a, b) => b.isAvailable - a.isAvailable
      );
      setMenus(sortedMenus);
    } catch (err) {
      setError(
        "Gagal memuat data menu. Pastikan backend berjalan & CORS diaktifkan."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  const handleSaveMenu = async (menuData, menuId) => {
    // ... (Fungsi ini tidak berubah)
    setError(null);
    try {
      const dataToSave = { ...menuData, price: Number(menuData.price) };
      if (menuId) {
        await api.put(`/menus/${menuId}`, dataToSave);
      } else {
        await api.post("/menus", dataToSave);
      }
      setShowFormModal(false);
      fetchMenus();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan menu.");
    }
  };

  const handleDeleteMenu = async () => {
    // ... (Fungsi ini tidak berubah)
    setError(null);
    try {
      await api.delete(`/menus/${deletingMenu._id}`);
      setShowDeleteModal(false);
      fetchMenus();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus menu.");
    }
  };

  // --- FUNGSI BARU UNTUK TOGGLE CEPAT ---
  const handleToggleAvailability = async (menuId) => {
    setError(null);
    try {
      // Panggil API baru kita
      await api.patch(`/menus/${menuId}/toggle`);

      // Update data di state secara manual (agar UI cepat berubah)
      setMenus(
        (currentMenus) =>
          currentMenus
            .map((menu) =>
              menu._id === menuId
                ? { ...menu, isAvailable: !menu.isAvailable }
                : menu
            )
            .sort((a, b) => b.isAvailable - a.isAvailable) // Urutkan lagi
      );
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengubah status menu.");
      // Jika gagal, panggil fetchMenus() untuk mengembalikan ke state semula
      fetchMenus();
    }
  };
  // ------------------------------------

  const openAddModal = () => {
    setEditingMenu(null);
    setShowFormModal(true);
  };
  const openEditModal = (menu) => {
    setEditingMenu(menu);
    setShowFormModal(true);
  };
  const openDeleteModal = (menu) => {
    setDeletingMenu(menu);
    setShowDeleteModal(true);
  };

  return (
    <>
      <Container>
        {error && (
          <Alert variant="danger" onClose={() => setError(null)} dismissible>
            {error}
          </Alert>
        )}

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="mb-0">Manajemen Menu</h2>
          <Button variant="primary" onClick={openAddModal}>
            <PlusCircle className="me-2" />
            Tambah Menu
          </Button>
        </div>

        {loading ? (
          <div className="text-center p-5">
            <Spinner
              animation="border"
              style={{ color: "var(--primary-color)" }}
            />
          </div>
        ) : (
          <Table
            responsive
            striped
            bordered
            hover
            className="shadow-sm"
            style={{ backgroundColor: "var(--card-background)" }}
          >
            <thead>
              <tr style={{ backgroundColor: "var(--secondary-color)" }}>
                <th>Gambar</th>
                <th>Nama</th>
                <th>Kategori</th>
                <th>Harga</th>
                <th>Status</th> {/* <-- KOLOM BARU */}
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {menus.map((menu) => (
                // Beri class 'table-secondary' jika tidak tersedia
                <tr
                  key={menu._id}
                  className={!menu.isAvailable ? "table-secondary" : ""}
                >
                  <td className="text-center">
                    <Image
                      src={menu.imageUrl}
                      thumbnail
                      style={{
                        width: "70px",
                        height: "70px",
                        objectFit: "cover",
                        filter: !menu.isAvailable ? "grayscale(100%)" : "none",
                      }}
                    />
                  </td>
                  <td className="align-middle fw-bold">{menu.name}</td>
                  <td className="align-middle">{menu.category}</td>
                  <td className="align-middle">
                    Rp {menu.price.toLocaleString("id-ID")}
                  </td>

                  {/* --- SWITCH BARU UNTUK TOGGLE CEPAT --- */}
                  <td className="align-middle text-center">
                    <Form.Check
                      type="switch"
                      id={`switch-${menu._id}`}
                      checked={menu.isAvailable}
                      onChange={() => handleToggleAvailability(menu._id)}
                      label={menu.isAvailable ? "Tersedia" : "Habis"}
                    />
                  </td>
                  {/* -------------------------------------- */}

                  <td className="align-middle text-center">
                    <Button
                      variant="outline-warning"
                      size="sm"
                      className="me-2"
                      onClick={() => openEditModal(menu)}
                    >
                      <PencilSquare />
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => openDeleteModal(menu)}
                    >
                      <Trash />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Container>

      <MenuFormModal
        show={showFormModal}
        onHide={() => setShowFormModal(false)}
        onSave={handleSaveMenu}
        initialData={editingMenu}
      />
      <DeleteConfirmationModal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteMenu}
        menuName={deletingMenu?.name}
      />
    </>
  );
};
