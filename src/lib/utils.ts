import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

import { siteConfig } from "@/lib/site-config"

/**
 * Merge Tailwind CSS classes with conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format an amount in cents to a localized currency string.
 * Reads currency and locale defaults from site.config.json.
 *
 * @param amountInCents - Price in cents (e.g., 2999 = $29.99)
 * @param currency - ISO 4217 currency code (defaults to siteConfig.currency)
 * @param locale - BCP 47 locale string (defaults to siteConfig.locale)
 * @returns Formatted currency string (e.g., "$29.99")
 */
export function formatCurrency(
  amountInCents: number,
  currency?: string,
  locale?: string,
): string {
  const resolvedCurrency = currency ?? siteConfig.currency
  const resolvedLocale = locale ?? siteConfig.locale

  return new Intl.NumberFormat(resolvedLocale, {
    style: "currency",
    currency: resolvedCurrency,
  }).format(amountInCents / 100)
}

/**
 * Convert a string to a URL-safe slug.
 * Lowercases, replaces non-alphanumeric characters with hyphens,
 * collapses consecutive hyphens, and trims leading/trailing hyphens.
 *
 * @param text - The string to slugify
 * @returns URL-safe slug (e.g., "My Product Name!" -> "my-product-name")
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
}
