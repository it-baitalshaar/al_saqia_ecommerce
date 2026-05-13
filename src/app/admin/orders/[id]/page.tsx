import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Order Detail" };

interface IOrderDetailProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({
  params,
}: IOrderDetailProps) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      user: { select: { name: true, email: true } },
      address: true,
      shippingMethod: true,
    },
  });

  if (!order) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
          <p className="text-sm text-muted-foreground">
            {order.user ? `${order.user.name} (${order.user.email})` : `Guest: ${order.guestEmail ?? "N/A"}`}
          </p>
        </div>
        <Badge className="text-sm">
          {order.status.replace(/_/g, " ")}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Items */}
        <Card>
          <CardHeader>
            <CardTitle>Items</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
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
            <Separator className="my-1" />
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
            <Separator className="my-1" />
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Shipping + Status */}
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Shipping</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <p className="font-medium">{order.shippingMethod.name}</p>
              <Badge variant="secondary" className="mt-1 text-xs">
                {order.shippingType}
              </Badge>
              {order.address && (
                <p className="mt-2 text-muted-foreground">
                  {order.address.fullName}, {order.address.line1}
                  {order.address.line2 && `, ${order.address.line2}`},{" "}
                  {order.address.city}, {order.address.state}{" "}
                  {order.address.postalCode}
                </p>
              )}
              {order.shippingMethod.pickupAddress && (
                <p className="mt-2 text-muted-foreground">
                  {order.shippingMethod.pickupAddress}
                </p>
              )}
              {order.trackingNumber && (
                <p className="mt-2">
                  <span className="text-muted-foreground">Tracking: </span>
                  <span className="font-medium">{order.trackingNumber}</span>
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderStatusSelect
                orderId={order.id}
                currentStatus={order.status}
                shippingType={order.shippingType}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
