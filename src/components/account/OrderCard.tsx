import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import type { TOrderStatus } from "@/lib/constants";

interface IOrderCardProps {
  readonly order: {
    id: string;
    orderNumber: string;
    status: TOrderStatus;
    total: number;
    createdAt: Date;
    _count: { items: number };
  };
}

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive"> = {
  PENDING: "secondary",
  CONFIRMED: "default",
  PROCESSING: "default",
  SHIPPED: "default",
  DELIVERED: "default",
  READY_FOR_PICKUP: "default",
  PICKED_UP: "default",
  CANCELLED: "destructive",
  REFUNDED: "destructive",
};

export function OrderCard({ order }: IOrderCardProps) {
  const variant = STATUS_VARIANT[order.status] ?? "secondary";
  const date = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <Link href={`/account/orders/${order.id}`}>
      <Card className="transition-shadow hover:shadow-lg">
        <CardContent className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">{order.orderNumber}</span>
              <Badge variant={variant} className="text-xs">
                {order.status.replace(/_/g, " ")}
              </Badge>
            </div>
            <div className="flex gap-3 text-xs text-muted-foreground">
              <span>{date}</span>
              <span>
                {order._count.items} {order._count.items === 1 ? "item" : "items"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">
              {formatCurrency(order.total)}
            </span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
