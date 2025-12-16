// self-order-frontend/src/components/CheckoutPage.jsx

import { useState } from "react";
import {
  Container,
  Button,
  Card,
  Form,
  Spinner,
  Alert,
  ListGroup,
  Image,
} from "react-bootstrap";
import {
  ArrowLeft,
  PlusCircleFill,
  DashCircleFill,
  CheckCircleFill,
} from "react-bootstrap-icons";
import { useCart } from "../context/CartContext"; // Pastikan path ini benar
import axios from "axios";
import { PaymentPage } from "./PaymentPage"; // Asumsi placeholder sudah ada

export const CheckoutPage = ({ user, onBack }) => {
  const { cartItems, increaseQuantity, decreaseQuantity, clearCart } =
    useCart();

  const [orderType, setOrderType] = useState("Dine In"); // Default 'Dine In'
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [orderDetails, setOrderDetails] = useState(null);
  const [view, setView] = useState("checkout"); // 'checkout' | 'payment'

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const otherFees = subtotal * 0.1; // Pajak 10%
  const totalPayment = subtotal + otherFees;

  const handleCreateOrder = async () => {
    setIsLoading(true);
    setError("");
    const itemsForBackend = cartItems.map((item) => ({
      _id: item._id,
      quantity: item.quantity,
      notes: "", // Kirim notes kosong
    }));
    try {
      const orderData = { customer: user, items: itemsForBackend, orderType };
      const response = await axios.post(
        "https://api.sekkita.my.id/api/orders",
        orderData
      );
      setOrderDetails(response.data.data.order);
      setView("payment");
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal membuat pesanan. Coba lagi."
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (view === "payment") {
    return (
      <PaymentPage
        orderDetails={orderDetails}
        onBack={() => setView("checkout")}
        onPaymentSuccess={clearCart}
      />
    );
  }

  return (
    <Container
      fluid
      className="p-0"
      style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}
    >
      {/* Header */}
      <div className="d-flex align-items-center p-3 bg-white shadow-sm sticky-top">
        <Button variant="link" onClick={onBack} className="p-0 me-2 text-dark">
          <ArrowLeft size={24} />
        </Button>
        <h5 className="mb-0 fw-bold">Order</h5>
      </div>

      <Container className="py-3">
        {/* Order Type Selection */}
        <Card className="mb-3 border-0 shadow-sm">
          <Card.Body>
            <Form.Label className="fw-bold mb-2">Tipe Pesanan</Form.Label>
            <div
              key="inline-radio"
              className="mb-1 d-flex justify-content-around"
            >
              <Form.Check
                inline
                label="Dine In"
                name="orderType"
                type="radio"
                id="dine-in"
                value="Dine In"
                checked={orderType === "Dine In"}
                onChange={(e) => setOrderType(e.target.value)}
                className="fw-bold"
              />
              <Form.Check
                inline
                label="Take Away"
                name="orderType"
                type="radio"
                id="take-away"
                value="Take Away"
                checked={orderType === "Take Away"}
                onChange={(e) => setOrderType(e.target.value)}
                className="fw-bold"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Ordered Items */}
        <Card className="mb-3 border-0 shadow-sm">
          <Card.Body>
            <h5 className="fw-bold mb-3">
              Item Pesanan (
              {cartItems.reduce((sum, item) => sum + item.quantity, 0)})
            </h5>
            <ListGroup variant="flush">
              {cartItems.map((item) => (
                <ListGroup.Item
                  key={item._id}
                  className="d-flex align-items-center px-0"
                >
                  <Image
                    src={item.imageUrl || "https://placehold.co/60x60?text=N/A"}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://placehold.co/60x60?text=N/A";
                    }}
                    rounded
                    style={{
                      width: "60px",
                      height: "60px",
                      objectFit: "cover",
                    }}
                    className="me-3"
                  />
                  <div className="flex-grow-1">
                    <p className="fw-bold mb-1">{item.name}</p>
                    <p className="mb-0 fw-bold">
                      Rp {item.price.toLocaleString("id-ID")}
                    </p>
                  </div>
                  {/* Quantity Controls */}
                  <div className="d-flex align-items-center">
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => decreaseQuantity(item._id)}
                      className="p-1 text-danger"
                    >
                      <DashCircleFill size={20} />
                    </Button>
                    <span className="mx-2 fw-bold fs-5">{item.quantity}</span>
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => increaseQuantity(item._id)}
                      className="p-1 text-primary"
                    >
                      <PlusCircleFill size={20} />
                    </Button>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card.Body>
        </Card>

        {/* Payment Details */}
        <Card className="mb-3 border-0 shadow-sm">
          <Card.Body>
            <h5 className="fw-bold mb-3">Rincian Pembayaran</h5>
            <div className="d-flex justify-content-between text-muted mb-1">
              <span>Subtotal</span>
              <span>Rp {subtotal.toLocaleString("id-ID")}</span>
            </div>
            <div className="d-flex justify-content-between text-muted mb-2">
              <span>Pajak & Biaya (10%)</span>
              <span>Rp {otherFees.toLocaleString("id-ID")}</span>
            </div>
            <hr className="my-2" />
            <div className="d-flex justify-content-between fw-bold fs-5">
              <span>Total</span>
              <span style={{ color: "var(--primary-color)" }}>
                Rp {totalPayment.toLocaleString("id-ID")}
              </span>
            </div>
          </Card.Body>
        </Card>

        {error && (
          <Alert variant="danger" className="mt-3">
            {error}
          </Alert>
        )}
      </Container>

      {/* Sticky Footer Button */}
      <div
        className="d-grid p-3 shadow-lg bg-white"
        style={{ position: "sticky", bottom: 0, borderTop: "1px solid #eee" }}
      >
        <Button
          variant="primary"
          size="lg"
          onClick={handleCreateOrder}
          disabled={isLoading || cartItems.length === 0}
          style={{
            backgroundColor: "var(--primary-color)",
            borderColor: "var(--primary-color)",
          }}
        >
          {isLoading ? (
            <Spinner as="span" size="sm" />
          ) : (
            `Lanjutkan ke Pembayaran 
            `
          )}
        </Button>
      </div>
    </Container>
  );
};
