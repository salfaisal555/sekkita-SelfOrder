// self-order-frontend/src/context/CartContext.jsx

import { createContext, useState, useContext, useEffect } from "react";
import { toast } from "react-toastify";

const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem("cartItems");
    return savedCart ? JSON.parse(savedCart) : [];
  });
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const increaseQuantity = (itemId) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item._id === itemId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQuantity = (itemId) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item._id === itemId);
      if (existingItem?.quantity === 1) {
        return prevItems.filter((item) => item._id !== itemId);
      }
      return prevItems.map((item) =>
        item._id === itemId ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  };

  const removeFromCart = (itemId) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item._id !== itemId)
    );
    toast.error("Item dihapus dari keranjang");
  };

  const addToCart = (menu) => {
    if (!menu.isAvailable) {
      toast.error(`${menu.name} sedang tidak tersedia.`);
      return;
    }
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item._id === menu._id);
      if (existingItem) {
        return prevItems.map((item) =>
          item._id === menu._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        // Hapus 'notes' saat menambahkan
        return [...prevItems, { ...menu, quantity: 1 }];
      }
    });
    toast.success(`${menu.name} ditambahkan ke keranjang!`);
  };

  // FUNGSI updateItemNotes DIHAPUS

  const clearCart = () => {
    setCartItems([]);
  };

  const value = {
    cartItems,
    addToCart,
    isCartOpen,
    openCart,
    closeCart,
    clearCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    // updateItemNotes DIHAPUS DARI SINI JUGA
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
