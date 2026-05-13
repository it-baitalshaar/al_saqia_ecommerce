/**
 * Types barrel file.
 * Re-exports all type definitions for convenient imports.
 */

export type {
  ISiteConfig,
  ISiteConfigTheme,
  ISiteConfigContact,
  ISiteConfigSocials,
  ISiteConfigFeatures,
} from "./site-config";

export type { IUser } from "./auth";

export type {
  ICategory,
  IProductImage,
  IVariant,
  IProduct,
  IProductWithDetails,
  IProductCard,
} from "./product";

export type {
  ICartItem,
  ICart,
  IGuestCartItem,
  IAddToCartProduct,
  ICartContext,
} from "./cart";

export type { IOrder, IOrderItem } from "./order";

export type { IShippingMethod } from "./shipping";
