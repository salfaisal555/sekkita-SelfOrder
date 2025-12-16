import { Modal } from "react-bootstrap";
import { useCart } from "../context/CartContext.jsx";
import { Cart } from "./Cart.jsx";

export const CartModal = () => {
  // Ambil state dan fungsi untuk kontrol modal dari context
  const { isCartOpen, closeCart } = useCart();

  return (
    // 'onHide' akan memanggil 'closeCart' saat user klik tombol close atau area luar modal
    <Modal show={isCartOpen} onHide={closeCart} centered>
      <Modal.Header closeButton>
        <Modal.Title>Keranjang Anda</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {/* Kita gunakan lagi komponen Cart di sini agar tampilannya konsisten */}
        <Cart />
      </Modal.Body>
    </Modal>
  );
};
