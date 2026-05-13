/**
 * Checkout validation schemas.
 * Address schema shared with account address management (Phase 6).
 */

import { z } from "zod";

export const addressSchema = z.object({
  fullName: z.string().min(1, "Full name is required").max(200),
  line1: z.string().min(1, "Address is required").max(300),
  line2: z.string().max(300).optional(),
  city: z.string().min(1, "City is required").max(100),
  state: z.string().min(1, "State is required").max(100),
  postalCode: z.string().max(20).optional(),
  country: z.string().min(1, "Country is required").max(100),
});

export const checkoutSchema = z.object({
  shippingMethodId: z.cuid("Invalid shipping method"),
  address: addressSchema.optional(),
  // Guest checkout fields (required when not authenticated)
  guestEmail: z.email("Valid email required").optional(),
  guestPhone: z.string().max(20).optional(),
  guestName: z.string().max(200).optional(),
  // Guest cart items (sent from localStorage when not authenticated)
  cartItems: z
    .array(
      z.object({
        productId: z.cuid(),
        variantId: z.cuid().nullable().optional(),
        quantity: z.int().min(1),
      }),
    )
    .optional(),
});

export type TAddressInput = z.infer<typeof addressSchema>;
export type TCheckoutInput = z.infer<typeof checkoutSchema>;
