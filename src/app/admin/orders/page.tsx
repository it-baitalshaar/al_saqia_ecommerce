import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Orders" };

interface IOrdersPageProps {
  searchParams: Promise<{ status?: string; shippingType?: string }>;
}

export default async function AdminOrdersPage({
  searchParams,
}: IOrdersPageProps) {
  const params = await searchParams;

  const where: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") where.status = params.status;
  if (params.shippingType && params.shippingType !== "ALL")
    where.shippingType = params.shippingType;

  const orders = await prisma.order.findMany({
    where,
    include: {
      user: { select: { name: true } },
      _count: { select: { items: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">Orders</h1>

      {orders.length === 0 ? (
        <p className="text-muted-foreground">No orders found.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-medium hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {order.user?.name ?? order.guestEmail ?? "Guest"}
                </TableCell>
                <TableCell>{order._count.items}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {order.shippingType}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className="text-xs">
                    {order.status.replace(/_/g, " ")}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(order.total)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
