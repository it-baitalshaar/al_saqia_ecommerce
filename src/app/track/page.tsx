"use client";

import { useState } from "react";
import { Loader2, Search } from "lucide-react";

import { formatCurrency } from "@/lib/utils";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OrderTimeline } from "@/components/account/OrderTimeline";

interface ITrackResult {
  orderNumber: string;
  status: string;
  shippingType: string;
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  trackingNumber: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    variantValue: string | null;
    quantity: number;
    price: number;
  }>;
  shippingMethod: { name: string; type: string; pickupAddress: string | null };
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<ITrackResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setIsLoading(true);

    try {
      const res = await fetch(
        `/api/track?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`,
      );

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Order not found");
        return;
      }

      const data = await res.json();
      setOrder(data.order);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container className="py-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-2 text-3xl font-bold tracking-tight">
          Track Your Order
        </h1>
        <p className="mb-8 text-muted-foreground">
          Enter your order number and email to check the status.
        </p>

        <form onSubmit={handleTrack} className="mb-8 grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="orderNumber">Order Number</Label>
            <Input
              id="orderNumber"
              placeholder="ORD-XXXXXXXX"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="trackEmail">Email</Label>
            <Input
              id="trackEmail"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            disabled={isLoading || !orderNumber || !email}
            className="w-fit"
          >
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Search className="size-4" />
            )}
            Track Order
          </Button>
        </form>

        {error && (
          <p role="alert" className="mb-4 text-sm text-destructive">
            {error}
          </p>
        )}

        {order && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{order.orderNumber}</CardTitle>
                <Badge>{order.status.replace(/_/g, " ")}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Placed on{" "}
                {new Date(order.createdAt).toLocaleDateString("en-AE", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </CardHeader>
            <CardContent className="grid gap-4">
              <OrderTimeline
                status={order.status as "CONFIRMED"}
                shippingType={order.shippingType as "DELIVERY"}
              />

              {order.trackingNumber && (
                <p className="text-sm">
                  <span className="text-muted-foreground">Tracking: </span>
                  <span className="font-medium">{order.trackingNumber}</span>
                </p>
              )}

              <Separator />

              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.productName}
                    {item.variantValue && ` — ${item.variantValue}`}
                    {item.quantity > 1 && ` × ${item.quantity}`}
                  </span>
                  <span>{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}

              <Separator />

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span>
                  {order.shippingCost === 0
                    ? "Free"
                    : formatCurrency(order.shippingCost)}
                </span>
              </div>
              {order.tax > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span>{formatCurrency(order.tax)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Container>
  );
}
