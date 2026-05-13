/**
 * Order validation schemas.
 * Validates status transitions against ORDER_STATUS_TRANSITIONS map.
 */

import { z } from "zod";

import {
  ORDER_STATUSES,
  ORDER_STATUS_TRANSITIONS,
  SHIPPING_TYPES,
} from "@/lib/constants";

import type { TOrderStatus, TShippingType } from "@/lib/constants";

export const updateOrderStatusSchema = z
  .object({
    status: z.enum(ORDER_STATUSES as unknown as [string, ...string[]]),
    currentStatus: z.enum(ORDER_STATUSES as unknown as [string, ...string[]]),
    shippingType: z.enum(SHIPPING_TYPES as unknown as [string, ...string[]]),
    trackingNumber: z.string().optional(),
  })
  .refine(
    (data) => {
      const transitions =
        ORDER_STATUS_TRANSITIONS[data.shippingType as TShippingType]?.[
          data.currentStatus as TOrderStatus
        ];
      return transitions?.includes(data.status);
    },
    { message: "Invalid status transition", path: ["status"] },
  )
  .refine(
    (data) => {
      if (data.status === "SHIPPED" && !data.trackingNumber) {
        return false;
      }
      return true;
    },
    {
      message: "Tracking number is required when marking as shipped",
      path: ["trackingNumber"],
    },
  );

export type TUpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
