/**
 * Cart validation schemas.
 * Used by cart API routes and client-side validation.
 */

import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z.cuid("Invalid product ID"),
  variantId: z.cuid("Invalid variant ID").nullable().default(null),
  quantity: z.int().min(1, "Quantity must be at least 1").default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.int().min(1, "Quantity must be at least 1"),
});

export const mergeCartSchema = z.object({
  items: z.array(
    z.object({
      productId: z.cuid("Invalid product ID"),
      variantId: z.cuid("Invalid variant ID").nullable().default(null),
      quantity: z.int().min(1).default(1),
    }),
  ),
});

export type TAddToCartInput = z.infer<typeof addToCartSchema>;
export type TUpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type TMergeCartInput = z.infer<typeof mergeCartSchema>;
