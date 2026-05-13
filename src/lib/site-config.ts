/**
 * Typed site configuration reader.
 * Imports site.config.json from project root and exports it as a typed object.
 * This is a build-time import — changes require a rebuild.
 */

import config from "../../site.config.json";

import type { ISiteConfig } from "@/types/site-config";

export const siteConfig: ISiteConfig = config;
