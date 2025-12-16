// self-order-admin/src/App.jsx

import { useState, useEffect } from "react";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage"; // Manajemen Menu
import { OrderManagementPage } from "./pages/OrderManagementPage";
import { ReportsPage } from "./pages/ReportsPage";
import { AdminHomePage } from "./pages/AdminHomePage"; // <-- IMPORT BARU
import { Container, Nav, Navbar, Button } from "react-bootstrap";

function App() {
  const [token, setToken] = useState(localStorage.getItem("adminToken"));
  const [view, setView] = useState("home"); // <-- DEFAULT VIEW: 'home'

  useEffect(() => {
    if (token) localStorage.setItem("adminToken", token);
    else localStorage.removeItem("adminToken");
  }, [token]);

  const handleLoginSuccess = (newToken) => {
    setToken(newToken);
    setView("home"); // <-- Arahkan ke 'home' setelah login
  };

  const handleLogout = () => setToken(null);

  if (!token) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <>
      <Navbar
        bg="dark"
        variant="dark"
        expand="lg"
        className="mb-4 shadow-sm d-print-none"
        style={{ backgroundColor: "var(--primary-color)" }}
      >
        <Container>
          <Navbar.Brand
            href="#home"
            className="fw-bold"
            onClick={() => setView("home")}
          >
            Admin Panel
          </Navbar.Brand>
          <Nav className="me-auto">
            {/* --- LINK BARU UNTUK DASHBOARD --- */}
            <Nav.Link onClick={() => setView("home")} active={view === "home"}>
              Dashboard
            </Nav.Link>
            {/* -------------------------------- */}
            <Nav.Link
              onClick={() => setView("orders")}
              active={view === "orders"}
            >
              Pesanan
            </Nav.Link>
            <Nav.Link
              onClick={() => setView("menus")}
              active={view === "menus"}
            >
              Menu
            </Nav.Link>
            <Nav.Link
              onClick={() => setView("reports")}
              active={view === "reports"}
            >
              Laporan
            </Nav.Link>
          </Nav>
          <Button variant="outline-light" onClick={handleLogout}>
            Logout
          </Button>
        </Container>
      </Navbar>

      {/* Konten Halaman Dinamis */}
      {view === "home" && <AdminHomePage token={token} />}
      {view === "orders" && <OrderManagementPage token={token} />}
      {view === "menus" && <DashboardPage token={token} />}
      {view === "reports" && <ReportsPage token={token} />}
    </>
  );
}

export default App;
