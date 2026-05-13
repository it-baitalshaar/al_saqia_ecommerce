"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { useCart } from "@/hooks/use-cart";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { CartSummary } from "@/components/cart/CartSummary";

export default function CartPage() {
  const { items, itemCount, subtotal, isLoading, updateQuantity, removeItem } =
    useCart();

  if (isLoading) {
    return (
      <Container className="py-8">
        <h1 className="mb-8 text-3xl font-bold tracking-tight">
          Shopping Cart
        </h1>
        <div className="grid gap-4">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex gap-4 py-4">
              <Skeleton className="size-20 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container className="py-8">
        <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
          <ShoppingCart className="size-12 text-muted-foreground/50" />
          <div>
            <h1 className="text-2xl font-bold">Your cart is empty</h1>
            <p className="mt-1 text-muted-foreground">
              Browse our products and add items to your cart.
            </p>
          </div>
          <Button nativeButton={false} render={<Link href="/products" />}>
            Browse Products
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Items */}
        <div className="divide-y">
          {items.map((item) => (
            <CartItemRow
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-20">
          <CartSummary itemCount={itemCount} subtotal={subtotal} />
        </div>
      </div>
    </Container>
  );
}
