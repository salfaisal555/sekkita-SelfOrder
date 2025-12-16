// self-order-frontend/src/App.jsx

import { useState, useEffect } from "react";
import {
  Container,
  Spinner,
  Alert,
  Image,
  ListGroup,
  Card,
} from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useCart } from "./context/CartContext.jsx";
import { LoginModal } from "./components/LoginModal.jsx";
import { CheckoutPage } from "./components/CheckoutPage.jsx";
import { MenuItem } from "./components/MenuItem.jsx";
import { CheckoutFooter } from "./components/CheckoutFooter.jsx";

// (Asumsi semua komponen lain sudah benar path importnya)

function App() {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("customerUser"); // Cek laci
    return savedUser ? JSON.parse(savedUser) : null; // Kalau ada pakai, kalau tidak null
  });

  const [view, setView] = useState("menu");

  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);

  const { cartItems } = useCart();

  useEffect(() => {
    const fetchMenus = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("https://api.sekkita.my.id/api/menus");
        if (!response.ok) throw new Error("Gagal mengambil data menu.");
        const result = await response.json();
        setMenus(result.data.menus);

        const uniqueCategories = [
          ...new Set(result.data.menus.map((m) => m.category)),
        ];
        setCategories(uniqueCategories);
        if (!activeCategory && uniqueCategories.length > 0) {
          setActiveCategory(uniqueCategories[0]);
        } else if (!activeCategory && uniqueCategories.length === 0) {
          setActiveCategory("All");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMenus();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem("customerUser", JSON.stringify(userData)); // Simpan data!
  };

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) {
      toast.warn("Keranjang Anda kosong!");
      return;
    }
    setView("checkout");
  };

  const filteredMenus =
    activeCategory === "All"
      ? menus
      : menus.filter((menu) => menu.category === activeCategory);

  // --- Tampilan Kondisional ---
  if (!user) {
    return <LoginModal show={!user} onLogin={handleLogin} />;
  }

  if (view === "checkout") {
    return <CheckoutPage user={user} onBack={() => setView("menu")} />;
  }

  // --- Tampilan Utama (Menu) ---
  return (
    <>
      <ToastContainer position="top-center" autoClose={2000} theme="light" />

      {/* Header Info Resto */}
      <div className="resto-header-info text-center">
        <Image src="https://iili.io/KUXKHxe.png" />
        <h5>Sekkita Hut</h5>
        <p>Open today, 08:00 - 22:45</p>
      </div>

      {/* --- BAGIAN NOMOR MEJA DIHAPUS DARI SINI --- */}
      {/* <div className="table-number-section"> ... </div> */}

      {/* Tab Kategori */}
      {categories.length > 0 && (
        <div className="category-tabs-container">
          <div className="category-tabs">
            {categories.map((category) => (
              <button
                key={category}
                className={`category-tab ${
                  activeCategory === category ? "active" : ""
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Kontainer Utama */}
      <Container fluid="md" className="px-md-3 px-0 pb-5 mb-5">
        {loading && (
          <div className="text-center p-5">
            <Spinner
              animation="border"
              style={{ color: "var(--primary-color)" }}
            />
          </div>
        )}
        {error && (
          <Alert variant="danger" className="mx-3">
            {error}
          </Alert>
        )}

        {/* Daftar Menu */}
        {!loading && !error && (
          <div
            className="menu-list shadow-sm"
            style={{
              backgroundColor: "var(--card-background)",
              borderRadius: "8px",
              overflow: "hidden",
            }}
          >
            {filteredMenus.map((menu) => (
              <MenuItem key={menu._id} menu={menu} />
            ))}
            {filteredMenus.length === 0 && !loading && (
              <div className="text-center text-muted py-5 px-3">
                Tidak ada menu di kategori '{activeCategory}'. Coba kategori
                lain.
              </div>
            )}
          </div>
        )}

        {/* --- BAGIAN "COMPLETE YOUR MEAL TOO" DIHAPUS DARI SINI --- */}
        {/* {!loading && !error && menus.length > 0 && ( ... )} */}
      </Container>

      {/* Footer Checkout yang Melayang */}
      <CheckoutFooter onCheckout={handleProceedToCheckout} />
    </>
  );
}

export default App;
