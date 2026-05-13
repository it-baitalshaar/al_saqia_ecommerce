/**
 * Shipping domain types.
 * Used in checkout flow and admin shipping management.
 */

import type { TShippingType } from "@/lib/constants";

export type { TShippingType };

export interface IShippingMethod {
  id: string;
  name: string;
  description: string | null;
  type: TShippingType;
  price: number;
  freeAbove: number | null;
  estimatedDays: string | null;
  pickupAddress: string | null;
  pickupInstructions: string | null;
  isActive: boolean;
}
