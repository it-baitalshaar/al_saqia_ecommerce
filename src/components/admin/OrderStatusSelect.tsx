"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ORDER_STATUS_TRANSITIONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

import type { TOrderStatus, TShippingType } from "@/lib/constants";

interface IOrderStatusSelectProps {
  readonly orderId: string;
  readonly currentStatus: TOrderStatus;
  readonly shippingType: TShippingType;
}

export function OrderStatusSelect({
  orderId,
  currentStatus,
  shippingType,
}: IOrderStatusSelectProps) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [trackingInput, setTrackingInput] = useState("");

  const validNext =
    ORDER_STATUS_TRANSITIONS[shippingType]?.[currentStatus] ?? [];

  if (validNext.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No further status transitions available.
      </p>
    );
  }

  const handleStatusChange = async (newStatus: string) => {
    const isDestructive = ["CANCELLED", "REFUNDED"].includes(newStatus);
    if (isDestructive && !confirm(`Are you sure you want to mark this order as ${newStatus}?`)) {
      return;
    }

    if (newStatus === "SHIPPED" && !trackingInput.trim()) {
      toast.error("Tracking number is required for shipped orders");
      return;
    }

    setIsUpdating(true);
    try {
      const body: Record<string, string> = { status: newStatus };
      if (newStatus === "SHIPPED") {
        body.trackingNumber = trackingInput.trim();
      }

      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast.success(`Status updated to ${newStatus.replace(/_/g, " ")}`);
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error ?? "Failed to update status");
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium">Update Status</p>
      {validNext.includes("SHIPPED") && shippingType === "DELIVERY" && (
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Tracking number"
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            className="h-8 flex-1 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {validNext.map((status) => {
          const isDestructive = ["CANCELLED", "REFUNDED"].includes(status);
          return (
            <Button
              key={status}
              variant={isDestructive ? "destructive" : "outline"}
              size="sm"
              disabled={isUpdating}
              onClick={() => handleStatusChange(status)}
            >
              {status.replace(/_/g, " ")}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
