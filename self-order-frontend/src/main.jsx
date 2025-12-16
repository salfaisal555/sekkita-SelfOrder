// src/main.jsx (versi update)

import "bootstrap/dist/css/bootstrap.min.css";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

import { CartProvider } from "./context/CartContext.jsx"; // <-- 1. IMPORT

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <CartProvider>
      {" "}
      {/* <-- 2. BUNGKUS APP */}
      <App />
    </CartProvider>{" "}
    {/* <-- 3. TUTUP BUNGKUS */}
  </React.StrictMode>
);
