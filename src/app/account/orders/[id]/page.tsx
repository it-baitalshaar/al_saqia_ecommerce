import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { siteConfig } from "@/lib/site-config";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OrderTimeline } from "@/components/account/OrderTimeline";

import type { Metadata } from "next";

interface IOrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Order Detail",
};

export default async function OrderDetailPage({
  params,
}: IOrderDetailPageProps) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      address: true,
      shippingMethod: {
        select: {
          name: true,
          type: true,
          pickupAddress: true,
          pickupInstructions: true,
        },
      },
    },
  });

  // Ownership check — return 404 to prevent ID enumeration
  if (!order || order.userId !== session.user.id) {
    notFound();
  }

  const isDelivery = order.shippingType === "DELIVERY";
  const showTracking =
    isDelivery &&
    order.trackingNumber &&
    ["SHIPPED", "DELIVERED"].includes(order.status);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Order {order.orderNumber}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Placed on{" "}
          {new Date(order.createdAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Status + Timeline */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Status</CardTitle>
            <Badge>{order.status.replace(/_/g, " ")}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <OrderTimeline
            status={order.status}
            shippingType={order.shippingType}
          />
          {showTracking && (
            <p className="mt-3 text-sm">
              <span className="text-muted-foreground">Tracking: </span>
              <span className="font-medium">{order.trackingNumber}</span>
            </p>
          )}
        </CardContent>
      </Card>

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
              <span className="font-medium">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
          <Separator className="my-2" />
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
          <Separator className="my-2" />
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Shipping Info */}
      <Card>
        <CardHeader>
          <CardTitle>
            {isDelivery ? "Delivery Address" : "Pickup Location"}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          <p className="font-medium">{order.shippingMethod.name}</p>
          {isDelivery && order.address && (
            <p className="mt-1 text-muted-foreground">
              {order.address.fullName}, {order.address.line1}
              {order.address.line2 && `, ${order.address.line2}`},{" "}
              {order.address.city}, {order.address.state}{" "}
              {order.address.postalCode}
            </p>
          )}
          {!isDelivery && order.shippingMethod.pickupAddress && (
            <>
              <p className="mt-1 text-muted-foreground">
                {order.shippingMethod.pickupAddress}
              </p>
              {order.shippingMethod.pickupInstructions && (
                <p className="mt-0.5 text-muted-foreground italic">
                  {order.shippingMethod.pickupInstructions}
                </p>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Contact for cancellation — ADR-016 */}
      <p className="text-xs text-muted-foreground">
        Need to cancel or modify this order? Contact us at{" "}
        {siteConfig.contact.email && (
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="underline hover:text-foreground"
          >
            {siteConfig.contact.email}
          </a>
        )}
        {siteConfig.contact.email && siteConfig.contact.phone && " or "}
        {siteConfig.contact.phone && (
          <a
            href={`tel:${siteConfig.contact.phone}`}
            className="underline hover:text-foreground"
          >
            {siteConfig.contact.phone}
          </a>
        )}
      </p>
    </div>
  );
}
