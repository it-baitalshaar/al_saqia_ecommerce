import Link from "next/link";

import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface ICartSummaryProps {
  readonly itemCount: number;
  readonly subtotal: number;
}

export function CartSummary({ itemCount, subtotal }: ICartSummaryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <Separator />
        <div className="flex justify-between font-semibold">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <Button
          className="w-full"
          disabled={itemCount === 0}
          nativeButton={false}
          render={<Link href="/checkout" />}
        >
          Proceed to Checkout
        </Button>
        <Button
          variant="ghost"
          className="w-full"
          nativeButton={false}
          render={<Link href="/products" />}
        >
          Continue Shopping
        </Button>
      </CardContent>
    </Card>
  );
}
