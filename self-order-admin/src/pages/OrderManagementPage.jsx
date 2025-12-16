// self-order-admin/src/pages/OrderManagementPage.jsx

import { useState, useEffect } from "react";
import {
  Container,
  Button,
  Spinner,
  Alert,
  Badge,
  Form,
  Nav,
} from "react-bootstrap";
import { Trash } from "react-bootstrap-icons"; // Import ikon Trash
import axios from "axios";
// Import modal konfirmasi hapus
import { DeleteConfirmationModal } from "../components/DeleteConfirmationModal";

// --- Komponen OrderCard Diperbarui ---
const OrderCard = ({ order, onStatusChange, onDeleteClick }) => {
  // Tambah prop onDeleteClick
  const [newStatus, setNewStatus] = useState(order.status);
  const [loadingUpdate, setLoadingUpdate] = useState(false); // Loading spesifik untuk update

  const handleUpdate = () => {
    setLoadingUpdate(true);
    onStatusChange(order._id, newStatus, () => setLoadingUpdate(false));
  };

  const getStatusVariant = (status) => {
    /* ... (tidak berubah) ... */
    switch (status) {
      case "PENDING":
        return "warning";
      case "PAID":
        return "info";
      case "COMPLETED":
        return "success";
      case "CANCELLED":
        return "danger";
      default:
        return "secondary";
    }
  };

  return (
    <div className="shadow-sm border rounded p-3 mb-3 bg-white">
      <div className="d-flex justify-content-between align-items-start">
        {" "}
        {/* Align start */}
        <div>
          <h5 className="fw-bold mb-1">{order.customer.name}</h5>
          <small className="text-muted d-block">
            Tipe: <strong>{order.orderType || "N/A"}</strong>
          </small>
          <small className="text-muted d-block">
            Metode: <strong>{order.paymentMethod || "-"}</strong>
          </small>
          <small className="text-muted">
            {new Date(order.createdAt).toLocaleString("id-ID")}
          </small>
        </div>
        <Badge bg={getStatusVariant(order.status)} pill>
          {order.status}
        </Badge>
      </div>
      <hr />
      <ul className="list-unstyled mb-2">
        {order.items.map((item, index /* ... (tidak berubah) ... */) => (
          <li key={index}>
            {" "}
            {item.quantity}x {item.name}{" "}
            {item.notes && (
              <small className="d-block text-muted fst-italic">
                {" "}
                - "{item.notes}"
              </small>
            )}{" "}
          </li>
        ))}
      </ul>
      <p className="fw-bold fs-5 mb-2">
        Total: Rp {order.totalAmount.toLocaleString("id-ID")}
      </p>

      <div className="d-flex justify-content-between align-items-center">
        {" "}
        {/* Wrap Update & Delete */}
        {/* Update Status (Jangan tampilkan jika CANCELLED) */}
        {order.status !== "CANCELLED" && (
          <div className="d-flex align-items-center">
            <Form.Select
              size="sm"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="me-2"
              style={{ maxWidth: "150px" }}
            >
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </Form.Select>
            <Button
              size="sm"
              onClick={handleUpdate}
              disabled={loadingUpdate || newStatus === order.status}
            >
              {loadingUpdate ? <Spinner as="span" size="sm" /> : "Update"}
            </Button>
          </div>
        )}
        {/* --- Tombol Delete (Hanya jika status CANCELLED) --- */}
        {order.status === "CANCELLED" && (
          <Button
            variant="outline-danger"
            size="sm"
            onClick={() => onDeleteClick(order)}
          >
            <Trash className="me-1" /> Hapus Permanen
          </Button>
        )}
        {/* ---------------------------------------------------- */}
        {/* Beri spacer jika bukan cancelled agar rata */}
        {order.status !== "CANCELLED" && <div></div>}
      </div>
    </div>
  );
};
// --- Akhir OrderCard ---

// --- Komponen Halaman Utama (OrderManagementPage) ---
export const OrderManagementPage = ({ token }) => {
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("PENDING");

  // --- State Baru untuk Modal Hapus ---
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingOrder, setDeletingOrder] = useState(null); // Menyimpan order yang akan dihapus
  // ------------------------------------

  const api = axios.create({
    baseURL: "https://api.sekkita.my.id/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  const fetchOrders = async () => {
    /* ... (tidak berubah) ... */
    if (allOrders.length === 0) setLoading(true);
    setError(null);
    try {
      const response = await api.get("/orders");
      setAllOrders(response.data.data.orders);
    } catch (err) {
      setError("Gagal memuat data pesanan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    /* ... (tidak berubah) ... */
    fetchOrders();
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (orderId, newStatus, callback) => {
    /* ... (tidak berubah) ... */
    setError(null);
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
    } catch (err) {
      setError("Gagal mengubah status pesanan.");
    } finally {
      if (callback) callback();
    }
  };

  // --- FUNGSI BARU UNTUK HANDLE DELETE ---
  const handleDeleteOrder = async () => {
    setError(null);
    try {
      await api.delete(`/orders/${deletingOrder._id}`);
      setShowDeleteModal(false); // Tutup modal
      fetchOrders(); // Refresh data
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus pesanan.");
    }
  };

  // --- Fungsi untuk membuka modal hapus ---
  const openDeleteModal = (order) => {
    setDeletingOrder(order);
    setShowDeleteModal(true);
  };
  // ----------------------------------------

  const filteredOrders = allOrders.filter(
    (order) => order.status === activeTab
  );

  return (
    <Container>
      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Manajemen Pesanan</h2>
        <Button
          variant="outline-primary"
          onClick={fetchOrders}
          disabled={loading}
        >
          {loading && allOrders.length > 0 ? (
            <Spinner as="span" size="sm" />
          ) : (
            "Refresh"
          )}
        </Button>
      </div>

      <Nav
        variant="tabs"
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-3"
      >
        {/* ... (Tab tidak berubah) ... */}
        <Nav.Item>
          <Nav.Link eventKey="PENDING">
            Pending{" "}
            <Badge bg="warning" pill>
              {allOrders.filter((o) => o.status === "PENDING").length}
            </Badge>
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="PAID">
            Paid{" "}
            <Badge bg="info" pill>
              {allOrders.filter((o) => o.status === "PAID").length}
            </Badge>
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="COMPLETED">
            Completed{" "}
            <Badge bg="success" pill>
              {allOrders.filter((o) => o.status === "COMPLETED").length}
            </Badge>
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="CANCELLED">
            Cancelled{" "}
            <Badge bg="danger" pill>
              {allOrders.filter((o) => o.status === "CANCELLED").length}
            </Badge>
          </Nav.Link>
        </Nav.Item>
      </Nav>

      {loading && allOrders.length === 0 ? (
        <div className="text-center p-5">
          <Spinner
            animation="border"
            style={{ color: "var(--primary-color)" }}
          />
        </div>
      ) : (
        <div>
          {filteredOrders.length === 0 && (
            <Alert variant="secondary" className="text-center">
              Tidak ada pesanan di kategori ini.
            </Alert>
          )}
          {filteredOrders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onStatusChange={handleStatusChange}
              onDeleteClick={openDeleteModal} // <-- Kirim fungsi pembuka modal
            />
          ))}
        </div>
      )}

      {/* --- Render Modal Konfirmasi Hapus --- */}
      <DeleteConfirmationModal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteOrder}
        // Kirim nama pelanggan untuk konfirmasi
        menuName={`Pesanan a/n ${deletingOrder?.customer?.name} (ID: ${deletingOrder?._id})`}
      />
      {/* ------------------------------------ */}
    </Container>
  );
};
