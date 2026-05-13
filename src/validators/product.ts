/**
 * Product validation schemas.
 * Shared between admin forms (Phase 7) and API routes.
 */

import { z } from "zod";

export const productImageSchema = z.object({
  url: z.url(),
  alt: z.string().default(""),
  position: z.int().min(0).default(0),
  isPrimary: z.boolean().default(false),
});

export const productVariantSchema = z.object({
  name: z.string().min(1, "Variant name is required"),
  value: z.string().min(1, "Variant value is required"),
  price: z.int().min(0, "Price must be 0 or more"),
  stock: z.int().min(0, "Stock must be 0 or more").default(0),
  sku: z.string().optional(),
});

export const createProductSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  description: z.string().min(1, "Description is required"),
  price: z.int().min(0, "Price must be 0 or more"),
  compareAtPrice: z.int().min(0).nullable().optional(),
  categoryId: z.cuid("Invalid category ID"),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  variants: z.array(productVariantSchema).default([]),
  images: z.array(productImageSchema).default([]),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  category: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().optional(),
});

export type TCreateProductInput = z.infer<typeof createProductSchema>;
export type TUpdateProductInput = z.infer<typeof updateProductSchema>;
export type TProductQuery = z.infer<typeof productQuerySchema>;
