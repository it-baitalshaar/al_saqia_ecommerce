"use client";

import { useEffect } from "react";

import { clearGuestCart } from "@/lib/cart-storage";

/**
 * Clears guest cart from localStorage on mount.
 * Used on the checkout success page to clean up after payment.
 */
export function GuestCartClearer() {
  useEffect(() => {
    clearGuestCart();
  }, []);

  return null;
}
