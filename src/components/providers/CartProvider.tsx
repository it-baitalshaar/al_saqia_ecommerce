"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import {
  getGuestCart,
  setGuestCart,
  clearGuestCart,
  guestItemsToCartItems,
} from "@/lib/cart-storage";

import type { ICartItem, ICartContext, IAddToCartProduct, IGuestCartItem } from "@/types/cart";
import type { IVariant } from "@/types/product";

export const CartContext = createContext<ICartContext | null>(null);

interface ICartProviderProps {
  readonly children: React.ReactNode;
}

export function CartProvider({ children }: ICartProviderProps) {
  const { status } = useSession();
  const [items, setItems] = useState<ICartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const prevStatusRef = useRef(status);
  const mergingRef = useRef(false);

  const isAuth = status === "authenticated";

  // Fetch cart on mount and auth change
  useEffect(() => {
    if (status === "loading") return;

    if (isAuth) {
      fetchAuthCart();
    } else {
      setItems(guestItemsToCartItems(getGuestCart()));
      setIsLoading(false);
    }
  }, [isAuth, status]);

  // Merge guest cart on login
  useEffect(() => {
    const prevStatus = prevStatusRef.current;
    prevStatusRef.current = status;

    if (
      prevStatus !== "authenticated" &&
      status === "authenticated" &&
      !mergingRef.current
    ) {
      const guestItems = getGuestCart();
      if (guestItems.length > 0) {
        mergeGuestCart(guestItems);
      }
    }
  }, [status]);

  async function fetchAuthCart() {
    setIsLoading(true);
    try {
      const res = await fetch("/api/cart");
      if (res.ok) {
        const data = await res.json();
        setItems(data.items);
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function mergeGuestCart(guestItems: IGuestCartItem[]) {
    mergingRef.current = true;
    try {
      await fetch("/api/cart/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: guestItems.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      clearGuestCart();
      await fetchAuthCart();
    } finally {
      mergingRef.current = false;
    }
  }

  const addItem = useCallback(
    async (product: IAddToCartProduct, variant: IVariant | null, quantity = 1) => {
      if (isAuth) {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: product.id,
            variantId: variant?.id ?? null,
            quantity,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setItems(data.items);
        }
      } else {
        const guestItems = getGuestCart();
        const key = `${product.id}:${variant?.id ?? "none"}`;
        const existing = guestItems.findIndex(
          (i) => `${i.productId}:${i.variantId ?? "none"}` === key,
        );

        if (existing >= 0) {
          guestItems[existing].quantity += quantity;
        } else {
          guestItems.push({
            productId: product.id,
            variantId: variant?.id ?? null,
            quantity,
            productName: product.name,
            productSlug: product.slug,
            productPrice: product.price,
            productImage: product.image,
            variantName: variant?.name ?? null,
            variantValue: variant?.value ?? null,
            variantPrice: variant?.price ?? null,
          });
        }

        setGuestCart(guestItems);
        setItems(guestItemsToCartItems(guestItems));
      }

      toast.success("Added to cart");
    },
    [isAuth],
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      if (isAuth) {
        await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
        setItems((prev) => prev.filter((i) => i.id !== itemId));
      } else {
        const guestItems = getGuestCart().filter(
          (i) => `${i.productId}:${i.variantId ?? "none"}` !== itemId,
        );
        setGuestCart(guestItems);
        setItems(guestItemsToCartItems(guestItems));
      }
    },
    [isAuth],
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (isAuth) {
        await fetch(`/api/cart/${itemId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity }),
        });
        setItems((prev) =>
          prev.map((i) => (i.id === itemId ? { ...i, quantity } : i)),
        );
      } else {
        const guestItems = getGuestCart();
        const item = guestItems.find(
          (i) => `${i.productId}:${i.variantId ?? "none"}` === itemId,
        );
        if (item) item.quantity = quantity;
        setGuestCart(guestItems);
        setItems(guestItemsToCartItems(guestItems));
      }
    },
    [isAuth],
  );

  const clearCart = useCallback(async () => {
    if (isAuth) {
      // Clear each item via API
      for (const item of items) {
        await fetch(`/api/cart/${item.id}`, { method: "DELETE" });
      }
      setItems([]);
    } else {
      clearGuestCart();
      setItems([]);
    }
  }, [isAuth, items]);

  const { itemCount, subtotal } = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const total = items.reduce((sum, i) => {
      const unitPrice = i.variant?.price ?? i.product.price;
      return sum + unitPrice * i.quantity;
    }, 0);
    return { itemCount: count, subtotal: total };
  }, [items]);

  const value = useMemo<ICartContext>(
    () => ({
      items,
      itemCount,
      subtotal,
      isLoading,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [items, itemCount, subtotal, isLoading, addItem, removeItem, updateQuantity, clearCart],
  );

  return <CartContext value={value}>{children}</CartContext>;
}
