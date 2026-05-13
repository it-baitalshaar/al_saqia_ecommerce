import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import type { ICartItem } from "@/types/cart";

interface IOrderSummaryProps {
  readonly items: ICartItem[];
  readonly subtotal: number;
  readonly shippingCost: number | null;
  readonly tax: number;
  readonly total: number;
}

export function OrderSummary({
  items,
  subtotal,
  shippingCost,
  tax,
  total,
}: IOrderSummaryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        {/* Items */}
        <div className="flex flex-col gap-2">
          {items.map((item) => {
            const unitPrice = item.variant?.price ?? item.product.price;
            return (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {item.product.name}
                  {item.variant && ` (${item.variant.value})`}
                  {item.quantity > 1 && ` × ${item.quantity}`}
                </span>
                <span>{formatCurrency(unitPrice * item.quantity)}</span>
              </div>
            );
          })}
        </div>

        <Separator />

        {/* Totals */}
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Shipping</span>
          <span>
            {shippingCost === null
              ? "Select shipping"
              : shippingCost === 0
                ? "Free"
                : formatCurrency(shippingCost)}
          </span>
        </div>

        {tax > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax</span>
            <span>{formatCurrency(tax)}</span>
          </div>
        )}

        <Separator />

        <div className="flex justify-between font-semibold">
          <span>Total</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
