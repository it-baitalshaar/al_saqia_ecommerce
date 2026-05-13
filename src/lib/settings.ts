import { cache } from "react";

import { prisma } from "@/lib/prisma";

/**
 * Fetch a single store setting by key.
 * Returns the string value or null if the key does not exist.
 * Deduped per request via React cache().
 */
export const getStoreSetting = cache(
  async (key: string): Promise<string | null> => {
    const setting = await prisma.storeSettings.findUnique({
      where: { key },
    });

    return setting?.value ?? null;
  },
);

/**
 * Fetch all store settings as a flat key-value record.
 * Deduped per request via React cache().
 */
export const getAllStoreSettings = cache(
  async (): Promise<Record<string, string>> => {
    const settings = await prisma.storeSettings.findMany();

    const result: Record<string, string> = {};
    for (const setting of settings) {
      result[setting.key] = setting.value;
    }

    return result;
  },
);
