//hooks/useCart.js
import { useContext } from "react";
import { CartContext } from "../contexts/CartContext";

export function useCart() {
  // return useContext(CartContext);
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
  
}
