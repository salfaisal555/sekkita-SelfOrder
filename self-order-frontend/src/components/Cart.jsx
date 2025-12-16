// Pastikan file CartContext.jsx ada di dalam folder 'src/context/'
import { useCart } from "../context/CartContext.jsx";
import { Button, Alert, ListGroup } from "react-bootstrap";
// Pastikan Anda sudah menjalankan: npm install react-bootstrap-icons
import { PlusCircle, DashCircle, Trash } from "react-bootstrap-icons";

export const Cart = ({ onCheckout }) => {
  const { cartItems, increaseQuantity, decreaseQuantity, removeFromCart } =
    useCart();

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Style untuk tombol +/-
  const controlButtonStyle = {
    cursor: "pointer",
    color: "var(--primary-color)",
  };

  if (cartItems.length === 0) {
    return (
      <div
        className="p-3 shadow-sm rounded-3"
        style={{ backgroundColor: "var(--card-background)" }}
      >
        <h4 className="mb-3">Pesanan Anda</h4>
        <Alert variant="secondary" className="text-center">
          Keranjang Anda masih kosong.
        </Alert>
      </div>
    );
  }

  return (
    <div
      className="p-3 shadow-sm rounded-3"
      style={{ backgroundColor: "var(--card-background)" }}
    >
      <h4 className="mb-3">Pesanan Anda ({totalItems} item)</h4>
      <ListGroup variant="flush">
        {cartItems.map((item) => (
          <ListGroup.Item
            key={item._id}
            className="d-flex align-items-center px-0"
          >
            <div className="flex-grow-1 me-2">
              <div className="fw-bold">{item.name}</div>
              <small>Rp {item.price.toLocaleString("id-ID")}</small>
            </div>
            <div className="d-flex align-items-center">
              <DashCircle
                size={20}
                style={controlButtonStyle}
                onClick={() => decreaseQuantity(item._id)}
              />
              <strong
                className="mx-2"
                style={{ minWidth: "20px", textAlign: "center" }}
              >
                {item.quantity}
              </strong>
              <PlusCircle
                size={20}
                style={controlButtonStyle}
                onClick={() => increaseQuantity(item._id)}
              />
              <Trash
                size={20}
                className="ms-3"
                style={{ cursor: "pointer", color: "#dc3545" }}
                onClick={() => removeFromCart(item._id)}
              />
            </div>
          </ListGroup.Item>
        ))}
      </ListGroup>
      <hr />
      <div className="d-flex justify-content-between fs-5 fw-bold mb-3">
        <span>Total:</span>
        <span>Rp {totalPrice.toLocaleString("id-ID")}</span>
      </div>
      <Button
        variant="success"
        className="w-100"
        size="lg"
        onClick={onCheckout}
        disabled={totalItems === 0}
      >
        Lanjutkan Pembayaran
      </Button>
    </div>
  );
};
