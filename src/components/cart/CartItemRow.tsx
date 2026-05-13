"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Package, Plus, Trash2 } from "lucide-react";

import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import type { ICartItem } from "@/types/cart";

interface ICartItemRowProps {
  readonly item: ICartItem;
  readonly onUpdateQuantity: (itemId: string, quantity: number) => Promise<void>;
  readonly onRemove: (itemId: string) => Promise<void>;
}

export function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
}: ICartItemRowProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const unitPrice = item.variant?.price ?? item.product.price;
  const lineTotal = unitPrice * item.quantity;

  const handleQuantityChange = async (newQuantity: number) => {
    setIsUpdating(true);
    try {
      await onUpdateQuantity(item.id, newQuantity);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async () => {
    setIsUpdating(true);
    try {
      await onRemove(item.id);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex gap-4 py-4">
      {/* Image */}
      <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-muted">
        {item.product.image ? (
          <Image
            src={item.product.image}
            alt={item.product.name}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Package className="size-6 text-muted-foreground/50" />
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col gap-1">
        <Link
          href={`/products/${item.product.slug}`}
          className="text-sm font-medium hover:underline"
        >
          {item.product.name}
        </Link>
        {item.variant && (
          <p className="text-xs text-muted-foreground">
            {item.variant.name}: {item.variant.value}
          </p>
        )}
        <p className="text-sm">{formatCurrency(unitPrice)}</p>
      </div>

      {/* Quantity + Total */}
      <div className="flex flex-col items-end gap-2">
        <p className="text-sm font-semibold">{formatCurrency(lineTotal)}</p>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-xs"
            disabled={item.quantity <= 1 || isUpdating}
            onClick={() => handleQuantityChange(item.quantity - 1)}
            aria-label="Decrease quantity"
          >
            <Minus className="size-3" />
          </Button>
          <span className="w-8 text-center text-sm">{item.quantity}</span>
          <Button
            variant="outline"
            size="icon-xs"
            disabled={isUpdating}
            onClick={() => handleQuantityChange(item.quantity + 1)}
            aria-label="Increase quantity"
          >
            <Plus className="size-3" />
          </Button>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={handleRemove}
          disabled={isUpdating}
          aria-label="Remove item"
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-3" />
        </Button>
      </div>
    </div>
  );
}
