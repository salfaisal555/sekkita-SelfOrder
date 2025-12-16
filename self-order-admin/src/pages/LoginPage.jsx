// self-order-admin/src/pages/LoginPage.jsx

import { useState } from "react";
// Import InputGroup untuk menggabungkan field & ikon
import {
  Container,
  Form,
  Button,
  Alert,
  Card,
  Image,
  InputGroup,
} from "react-bootstrap";
// Import ikon mata
import { Eye, EyeSlash } from "react-bootstrap-icons";
import axios from "axios";

export const LoginPage = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // State baru untuk visibility password
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await axios.post(
        "https://api.sekkita.my.id/api/auth/login",
        {
          email,
          password,
        }
      );
      onLoginSuccess(response.data.token);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Gagal login. Periksa koneksi Anda.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container
      className="d-flex align-items-center justify-content-center"
      style={{ minHeight: "100vh" }}
    >
      <Card style={{ width: "24rem" }} className="shadow-lg border-0">
        <Card.Body className="p-5">
          <div className="text-center mb-4">
            <Image src="https://iili.io/KUXKHxe.png" />
            <h2 className="mt-3 mb-0 fw-bold">Admin Panel</h2>
            <small className="text-muted">Login untuk mengelola resto</small>
          </div>

          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="formEmail">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="admin@resto.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>

            {/* --- Ini adalah bagian yang diubah --- */}
            <Form.Group className="mb-4" controlId="formPassword">
              <Form.Label>Password</Form.Label>
              <InputGroup>
                <Form.Control
                  // Ganti type berdasarkan state
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {/* Tombol untuk toggle visibility */}
                <Button
                  variant="outline-secondary"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeSlash /> : <Eye />}
                </Button>
              </InputGroup>
            </Form.Group>
            {/* --- Akhir bagian yang diubah --- */}

            <Button
              variant="primary"
              type="submit"
              className="w-100"
              disabled={loading}
            >
              {loading ? "Memproses..." : "Login"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};
