"use client";

import { useContext } from "react";

import { CartContext } from "@/components/providers/CartProvider";

import type { ICartContext } from "@/types/cart";

export function useCart(): ICartContext {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
}
