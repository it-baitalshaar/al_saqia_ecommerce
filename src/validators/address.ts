/**
 * Address validation schemas.
 * Re-exports addressSchema from checkout, extends with isDefault for account management.
 */

import { z } from "zod";

import { addressSchema } from "@/validators/checkout";

export { addressSchema };
export type { TAddressInput } from "@/validators/checkout";

export const addressWithDefaultSchema = addressSchema.extend({
  isDefault: z.boolean().default(false),
});

export type TAddressWithDefaultInput = z.infer<typeof addressWithDefaultSchema>;
