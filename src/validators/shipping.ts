/**
 * Shipping method validation schemas.
 * Used by admin shipping CRUD (Phase 7).
 */

import { z } from "zod";

export const createShippingMethodSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  description: z.string().max(500).optional(),
  type: z.enum(["DELIVERY", "PICKUP"]),
  price: z.int().min(0, "Price must be 0 or more").default(0),
  freeAbove: z.int().min(0).nullable().default(null),
  estimatedDays: z.string().max(50).optional(),
  pickupAddress: z.string().max(500).optional(),
  pickupInstructions: z.string().max(1000).optional(),
  isActive: z.boolean().default(true),
});

export const updateShippingMethodSchema = createShippingMethodSchema.partial();

export type TCreateShippingMethodInput = z.infer<typeof createShippingMethodSchema>;
export type TUpdateShippingMethodInput = z.infer<typeof updateShippingMethodSchema>;
