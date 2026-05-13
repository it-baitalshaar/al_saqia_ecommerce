import { Check, Circle } from "lucide-react";

import { cn } from "@/lib/utils";

import type { TOrderStatus, TShippingType } from "@/lib/constants";

interface IOrderTimelineProps {
  readonly status: TOrderStatus;
  readonly shippingType: TShippingType;
}

const DELIVERY_STEPS: TOrderStatus[] = [
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
];

const PICKUP_STEPS: TOrderStatus[] = [
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_PICKUP",
  "PICKED_UP",
];

const STATUS_LABELS: Record<string, string> = {
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  READY_FOR_PICKUP: "Ready for Pickup",
  PICKED_UP: "Picked Up",
};

export function OrderTimeline({ status, shippingType }: IOrderTimelineProps) {
  const steps = shippingType === "DELIVERY" ? DELIVERY_STEPS : PICKUP_STEPS;
  const currentIndex = steps.indexOf(status);

  // Handle terminal statuses (CANCELLED, REFUNDED) — show as-is
  if (status === "CANCELLED" || status === "REFUNDED") {
    return (
      <div className="text-sm text-muted-foreground">
        Order {status.toLowerCase()}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      {steps.map((step, index) => {
        const isCompleted = index <= currentIndex;
        const isLast = index === steps.length - 1;

        return (
          <div key={step} className="flex items-center gap-1">
            <div className="flex flex-col items-center gap-0.5">
              <div
                className={cn(
                  "flex size-6 items-center justify-center rounded-full",
                  isCompleted
                    ? "bg-primary text-primary-foreground"
                    : "border-2 border-muted-foreground/30",
                )}
              >
                {isCompleted ? (
                  <Check className="size-3" />
                ) : (
                  <Circle className="size-2 text-muted-foreground/30" />
                )}
              </div>
              <span
                className={cn(
                  "text-[10px] leading-tight",
                  isCompleted ? "font-medium" : "text-muted-foreground",
                )}
              >
                {STATUS_LABELS[step]}
              </span>
            </div>
            {!isLast && (
              <div
                className={cn(
                  "mb-4 h-0.5 w-6 sm:w-10",
                  index < currentIndex ? "bg-primary" : "bg-muted-foreground/20",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
