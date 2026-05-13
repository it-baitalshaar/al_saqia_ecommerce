import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { Package } from "lucide-react";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { OrderCard } from "@/components/account/OrderCard";

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/account/orders");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      createdAt: true,
      _count: { select: { items: true } },
    },
  });

  if (orders.length === 0) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold tracking-tight">My Orders</h1>
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <Package className="size-12 text-muted-foreground/50" />
          <div>
            <p className="text-lg font-medium">No orders yet</p>
            <p className="text-sm text-muted-foreground">
              When you place an order, it will appear here.
            </p>
          </div>
          <Button nativeButton={false} render={<Link href="/products" />}>
            Browse Products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">My Orders</h1>
      <div className="flex flex-col gap-3">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
}
