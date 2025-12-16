// self-order-frontend/src/components/MenuItem.jsx

import { Image, Button, Badge } from "react-bootstrap";
import { useCart } from "../context/CartContext";
import { Plus, Dash } from "react-bootstrap-icons";

export const MenuItem = ({ menu }) => {
  const { cartItems, addToCart, increaseQuantity, decreaseQuantity } =
    useCart();
  const isAvailable = menu.isAvailable !== false;

  const itemInCart = cartItems.find((item) => item._id === menu._id);
  const quantityInCart = itemInCart?.quantity || 0;

  return (
    <div
      className={`menu-item d-flex align-items-center ${
        !isAvailable ? "unavailable" : ""
      }`}
    >
      <Image
        src={menu.imageUrl || "https://placehold.co/75x75?text=N/A"}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = "https://placehold.co/75x75?text=N/A";
        }}
        className="menu-item-image me-3 flex-shrink-0"
        alt={menu.name}
      />
      <div className="flex-grow-1 me-2">
        <div className="menu-item-title">{menu.name}</div>
        <p className="menu-item-description">{menu.description}</p>
        <div className="menu-item-price">
          Rp {menu.price.toLocaleString("id-ID")}
        </div>
      </div>

      {/* Kontrol Kuantitas / Tombol Add */}
      <div className="flex-shrink-0" style={{ minWidth: "90px" }}>
        {!isAvailable ? (
          <Badge bg="secondary" pill style={{ fontSize: "0.75rem" }}>
            Habis
          </Badge>
        ) : quantityInCart === 0 ? (
          <Button
            variant="outline-primary" // Nanti warnanya di-override CSS
            size="sm"
            className="add-button"
            onClick={() => addToCart(menu)}
          >
            Add
          </Button>
        ) : (
          <div className="quantity-controls">
            <Button
              variant="link"
              size="sm"
              onClick={() => decreaseQuantity(menu._id)}
              className="text-danger p-0"
            >
              <Dash />
            </Button>
            <span className="quantity-value">{quantityInCart}</span>
            <Button
              variant="link"
              size="sm"
              onClick={() => increaseQuantity(menu._id)}
              className="text-primary p-0"
            >
              <Plus />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
