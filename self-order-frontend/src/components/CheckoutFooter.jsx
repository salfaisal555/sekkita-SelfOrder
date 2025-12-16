// self-order-frontend/src/components/CheckoutFooter.jsx

import { useCart } from "../context/CartContext";
import { Button, Badge } from "react-bootstrap";
import { BasketFill } from "react-bootstrap-icons"; // Ganti ikon

export const CheckoutFooter = ({ onCheckout }) => {
  const { cartItems } = useCart();

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  if (totalItems === 0) {
    return null; // Sembunyikan jika keranjang kosong
  }

  return (
    <div className="checkout-footer d-flex justify-content-between align-items-center">
      <div className="d-flex align-items-center">
        <div className="position-relative me-3 basket-icon">
          <BasketFill size={24} />
          <Badge pill className="item-count-badge">
            {totalItems}
          </Badge>
        </div>
        <div className="total-price">
          Rp {totalPrice.toLocaleString("id-ID")}
        </div>
      </div>
      <Button className="btn-checkout" onClick={onCheckout}>
        Check Out ({totalItems})
      </Button>
    </div>
  );
};
