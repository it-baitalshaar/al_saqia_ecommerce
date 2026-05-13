"use client";

import { useState } from "react";
import { Loader2, ShoppingCart } from "lucide-react";

import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";

import type { IAddToCartProduct } from "@/types/cart";
import type { IVariant } from "@/types/product";

interface IAddToCartButtonProps {
  readonly product: IAddToCartProduct;
  readonly selectedVariant: IVariant | null;
  readonly hasVariants: boolean;
  readonly allGroupsSelected: boolean;
}

export function AddToCartButton({
  product,
  selectedVariant,
  hasVariants,
  allGroupsSelected,
}: IAddToCartButtonProps) {
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  const isOutOfStock =
    hasVariants && selectedVariant && selectedVariant.stock === 0;
  const needsSelection = hasVariants && !allGroupsSelected;
  const isDisabled = isAdding || needsSelection || !!isOutOfStock;

  const getLabel = () => {
    if (isAdding) return "Adding...";
    if (isOutOfStock) return "Out of Stock";
    if (needsSelection) return "Select Options";
    return "Add to Cart";
  };

  const handleClick = async () => {
    setIsAdding(true);
    try {
      await addItem(product, selectedVariant, 1);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Button
      size="lg"
      disabled={isDisabled}
      onClick={handleClick}
      className="mt-2 w-full sm:w-auto"
    >
      {isAdding ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <ShoppingCart className="size-4" />
      )}
      {getLabel()}
    </Button>
  );
}
