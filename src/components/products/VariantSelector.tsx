"use client";

import { useState, useMemo } from "react";

import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import type { IVariant } from "@/types/product";

interface IVariantSelectorProps {
  readonly variants: IVariant[];
  readonly basePrice: number;
  readonly onSelectionChange?: (
    selectedVariants: Record<string, IVariant>,
  ) => void;
}

export function VariantSelector({
  variants,
  basePrice,
  onSelectionChange,
}: IVariantSelectorProps) {
  const [selected, setSelected] = useState<Record<string, IVariant>>({});

  const groups = useMemo(() => {
    const map = new Map<string, IVariant[]>();
    for (const variant of variants) {
      const existing = map.get(variant.name) ?? [];
      existing.push(variant);
      map.set(variant.name, existing);
    }
    return map;
  }, [variants]);

  if (variants.length === 0) {
    return null;
  }

  const handleSelect = (variant: IVariant) => {
    const next = { ...selected };

    if (selected[variant.name]?.id === variant.id) {
      delete next[variant.name];
    } else {
      next[variant.name] = variant;
    }

    setSelected(next);
    onSelectionChange?.(next);
  };

  return (
    <div className="flex flex-col gap-4">
      {Array.from(groups.entries()).map(([groupName, groupVariants]) => (
        <div key={groupName} className="flex flex-col gap-2">
          <span className="text-sm font-medium">{groupName}</span>
          <div className="flex flex-wrap gap-2">
            {groupVariants.map((variant) => {
              const isSelected = selected[groupName]?.id === variant.id;
              const isOutOfStock = variant.stock === 0;
              const priceDiff = variant.price - basePrice;

              const isColorGroup = groupName.toLowerCase() === "color";
              const colorMap: Record<string, string> = {
                black: "#000", white: "#fff", navy: "#1e3a5f",
                silver: "#c0c0c0", blue: "#3b82f6", red: "#ef4444",
                gray: "#6b7280", brown: "#92400e", olive: "#6b7020",
                purple: "#9333ea", green: "#22c55e", "rose gold": "#b76e79",
                brass: "#b5a642",
              };

              return (
                <Button
                  key={variant.id}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  disabled={isOutOfStock}
                  onClick={() => handleSelect(variant)}
                  className={cn(
                    "relative",
                    isOutOfStock && "line-through opacity-50",
                  )}
                >
                  {isColorGroup && (
                    <span
                      className="size-3 shrink-0 rounded-full border border-border"
                      style={{
                        backgroundColor:
                          colorMap[variant.value.toLowerCase()] ?? "#888",
                      }}
                    />
                  )}
                  {variant.value}
                  {priceDiff !== 0 && !isOutOfStock && (
                    <span className="ml-1 text-xs opacity-70">
                      {priceDiff > 0 ? "+" : ""}
                      {formatCurrency(priceDiff)}
                    </span>
                  )}
                  {isOutOfStock && (
                    <span className="sr-only"> (Out of stock)</span>
                  )}
                </Button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
