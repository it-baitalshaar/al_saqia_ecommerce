/**
 * Product domain types.
 * Used across listing, detail, cart, and admin pages.
 */

export interface ICategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
}

export interface IProductImage {
  id: string;
  url: string;
  alt: string;
  position: number;
  isPrimary: boolean;
}

export interface IVariant {
  id: string;
  name: string;
  value: string;
  price: number;
  stock: number;
  sku?: string | null;
}

export interface IProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  isActive: boolean;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductWithDetails extends IProduct {
  category: ICategory;
  variants: IVariant[];
  images: IProductImage[];
}

/**
 * Lightweight product type for listing cards.
 * Only includes first image and category name/slug.
 */
export interface IProductCard {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  createdAt: Date;
  category: Pick<ICategory, "name" | "slug">;
  image: Pick<IProductImage, "url" | "alt"> | null;
}
