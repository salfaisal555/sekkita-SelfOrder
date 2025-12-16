import { useCart } from "../context/CartContext.jsx";
import { Button, Badge } from "react-bootstrap";
import { Cart as CartIcon } from "react-bootstrap-icons";

export const CartButton = () => {
  const { cartItems, openCart } = useCart(); // Ambil fungsi openCart dari context
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  if (totalItems === 0) {
    return null; // Sembunyikan tombol jika keranjang kosong
  }

  return (
    <Button
      variant="primary"
      className="d-md-none" // Hanya tampil di mobile
      onClick={openCart} // Panggil fungsi openCart saat tombol diklik
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        zIndex: 1050,
        borderRadius: "50px",
        padding: "10px 15px",
        fontSize: "1.2rem",
        boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
      }}
    >
      <CartIcon size={24} />
      <Badge
        pill
        bg="danger"
        style={{ position: "absolute", top: "-5px", right: "-5px" }}
      >
        {totalItems}
      </Badge>
    </Button>
  );
};
