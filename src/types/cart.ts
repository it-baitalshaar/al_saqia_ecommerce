/**
 * Cart domain types.
 * Supports dual-mode cart: guest (localStorage) and authenticated (DB).
 */

import type { IVariant } from "@/types/product";

export interface ICartItem {
  id: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  product: {
    name: string;
    slug: string;
    price: number;
    image: string | null;
  };
  variant: {
    name: string;
    value: string;
    price: number;
  } | null;
}

export interface ICart {
  items: ICartItem[];
  itemCount: number;
  subtotal: number;
}

/**
 * Denormalized guest cart item stored in localStorage.
 * Includes product/variant details so the cart page renders without API calls.
 */
export interface IGuestCartItem {
  productId: string;
  variantId: string | null;
  quantity: number;
  productName: string;
  productSlug: string;
  productPrice: number;
  productImage: string | null;
  variantName: string | null;
  variantValue: string | null;
  variantPrice: number | null;
}

/**
 * Focused product input for addItem — avoids passing full product object.
 */
export interface IAddToCartProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string | null;
}

/**
 * Cart context API exposed by CartProvider via useCart() hook.
 */
export interface ICartContext {
  items: ICartItem[];
  itemCount: number;
  subtotal: number;
  isLoading: boolean;
  addItem: (
    product: IAddToCartProduct,
    variant: IVariant | null,
    quantity?: number,
  ) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
}
