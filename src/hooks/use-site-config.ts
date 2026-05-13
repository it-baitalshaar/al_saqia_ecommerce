/**
 * Client-side hook for accessing site configuration.
 * Since the config is static JSON imported at build time,
 * this simply re-exports the typed config for use in client components.
 */

import { siteConfig } from "@/lib/site-config";

import type { ISiteConfig } from "@/types/site-config";

export function useSiteConfig(): ISiteConfig {
  return siteConfig;
}
