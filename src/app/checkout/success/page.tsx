import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { GuestCartClearer } from "@/components/cart/GuestCartClearer";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order Confirmed",
};

interface ISuccessPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

export default async function CheckoutSuccessPage({
  searchParams,
}: ISuccessPageProps) {
  const params = await searchParams;
  const sessionId = params.session_id;

  if (!sessionId) {
    return (
      <Container className="py-16 text-center">
        <p className="text-muted-foreground">Invalid session. No order found.</p>
        <Button
          className="mt-4"
          nativeButton={false}
          render={<Link href="/products" />}
        >
          Continue Shopping
        </Button>
      </Container>
    );
  }

  const order = await prisma.order.findUnique({
    where: { stripeSessionId: sessionId },
    include: {
      items: true,
      shippingMethod: { select: { name: true, type: true } },
      address: true,
    },
  });

  if (!order) {
    return (
      <Container className="py-16 text-center">
        <p className="text-muted-foreground">
          Order not found. It may still be processing.
        </p>
        <Button
          className="mt-4"
          nativeButton={false}
          render={<Link href="/" />}
        >
          Go Home
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <div className="mx-auto max-w-2xl">
        {/* Success header */}
        <div className="mb-8 text-center">
          <div className="animate-scale-bounce mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
            <CheckCircle2 className="size-10 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h1 className="animate-slide-up text-2xl font-bold">Order Confirmed!</h1>
          <p className="mt-1 text-muted-foreground">
            Thank you for your purchase. Your order number is{" "}
            <span className="font-semibold text-foreground">
              {order.orderNumber}
            </span>
          </p>
        </div>

        {/* Order details */}
        <Card>
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {/* Items */}
            <div className="flex flex-col gap-2">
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
            </div>

            <Separator />

            {/* Totals */}
            <div className="grid gap-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>
                  {order.shippingCost === 0
                    ? "Free"
                    : formatCurrency(order.shippingCost)}
                </span>
              </div>
              {order.tax > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span>{formatCurrency(order.tax)}</span>
                </div>
              )}
            </div>

            <Separator />

            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>

            {/* Shipping info */}
            <Separator />
            <div className="text-sm">
              <p className="font-medium">
                {order.shippingMethod.name}
              </p>
              {order.address && (
                <p className="mt-1 text-muted-foreground">
                  {order.address.fullName}, {order.address.line1}
                  {order.address.line2 && `, ${order.address.line2}`},{" "}
                  {order.address.city}, {order.address.state}{" "}
                  {order.address.postalCode}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Guest: track order + create account prompts */}
        {!order.userId && (
          <Card className="mt-4">
            <CardContent className="text-sm">
              <p>
                Track your order anytime at{" "}
                <Link href="/track" className="text-primary underline">
                  /track
                </Link>{" "}
                using your order number and email.
              </p>
              <p className="mt-2 text-muted-foreground">
                Want to save your info for next time?{" "}
                <Link href="/register" className="text-primary underline">
                  Create an account
                </Link>
              </p>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            nativeButton={false}
            render={<Link href="/products" />}
          >
            Continue Shopping
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/track" />}
          >
            Track Order
          </Button>
        </div>

        <GuestCartClearer />
      </div>
    </Container>
  );
}
