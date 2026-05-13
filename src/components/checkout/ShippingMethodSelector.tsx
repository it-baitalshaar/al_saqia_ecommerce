"use client";

import { MapPin, Truck } from "lucide-react";

import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

import type { IShippingMethod } from "@/types/shipping";

interface IShippingMethodSelectorProps {
  readonly methods: IShippingMethod[];
  readonly selectedId: string | null;
  readonly subtotal: number;
  readonly onSelect: (method: IShippingMethod) => void;
}

export function ShippingMethodSelector({
  methods,
  selectedId,
  subtotal,
  onSelect,
}: IShippingMethodSelectorProps) {
  const deliveryMethods = methods.filter((m) => m.type === "DELIVERY");
  const pickupMethods = methods.filter((m) => m.type === "PICKUP");

  const getShippingPrice = (method: IShippingMethod): number => {
    if (method.type === "PICKUP") return 0;
    if (method.freeAbove !== null && subtotal >= method.freeAbove) return 0;
    return method.price;
  };

  const renderMethod = (method: IShippingMethod) => {
    const isSelected = selectedId === method.id;
    const price = getShippingPrice(method);
    const isFreeThreshold =
      method.type === "DELIVERY" &&
      method.freeAbove !== null &&
      subtotal >= method.freeAbove;

    return (
      <button
        key={method.id}
        type="button"
        onClick={() => onSelect(method)}
        className={cn(
          "flex w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors",
          isSelected
            ? "border-primary bg-primary/5 ring-1 ring-primary"
            : "border-border hover:border-foreground/20",
        )}
      >
        <div
          className={cn(
            "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2",
            isSelected ? "border-primary bg-primary" : "border-muted-foreground/40",
          )}
        >
          {isSelected && <div className="size-1.5 rounded-full bg-primary-foreground" />}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{method.name}</span>
            <span className="text-sm font-semibold">
              {price === 0 ? "Free" : formatCurrency(price)}
              {isFreeThreshold && (
                <span className="ml-1 text-xs text-muted-foreground line-through">
                  {formatCurrency(method.price)}
                </span>
              )}
            </span>
          </div>
          {method.description && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {method.description}
            </p>
          )}
          {method.type === "DELIVERY" && method.estimatedDays && (
            <p className="mt-1 text-xs text-muted-foreground">
              Estimated: {method.estimatedDays}
            </p>
          )}
          {method.type === "PICKUP" && method.pickupAddress && (
            <p className="mt-1 text-xs text-muted-foreground">
              {method.pickupAddress}
            </p>
          )}
          {method.type === "PICKUP" && method.pickupInstructions && (
            <p className="mt-0.5 text-xs text-muted-foreground italic">
              {method.pickupInstructions}
            </p>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {deliveryMethods.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Truck className="size-4" />
            Delivery
          </div>
          {deliveryMethods.map(renderMethod)}
        </div>
      )}
      {pickupMethods.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <MapPin className="size-4" />
            Pickup
          </div>
          {pickupMethods.map(renderMethod)}
        </div>
      )}
    </div>
  );
}
