/**
 * Order domain types.
 * Used across checkout, account orders, and admin order management.
 */

import type { TOrderStatus, TShippingType } from "@/lib/constants";

export type { TOrderStatus };

export interface IOrderItem {
  id: string;
  productName: string;
  variantName: string | null;
  variantValue: string | null;
  quantity: number;
  price: number;
}

export interface IOrder {
  id: string;
  orderNumber: string;
  status: TOrderStatus;
  shippingType: TShippingType;
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  trackingNumber: string | null;
  createdAt: Date;
  items: IOrderItem[];
  shippingSnapshot: {
    name: string;
    type: TShippingType;
  };
  address: {
    fullName: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  } | null;
}
