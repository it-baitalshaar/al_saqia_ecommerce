"use client";

import { useCart } from "@/hooks/use-cart";

export function CartBadge() {
  const { itemCount } = useCart();

  return (
    <span
      className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground"
      suppressHydrationWarning
    >
      {itemCount}
    </span>
  );
}
