/**
 * Prisma client singleton.
 * Prisma v7 with `prisma-client` generator requires a driver adapter
 * since the datasource URL is no longer specified in schema.prisma.
 * The adapter connects to PostgreSQL using the DATABASE_URL env var.
 * In development, the client is cached on globalThis to survive HMR.
 *
 * When DATABASE_URL is missing and NODE_ENV is not "production", an offline
 * stub is used so you can browse the UI with empty data (writes still fail).
 */

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";
import { createOfflinePrismaStub } from "@/lib/prisma-offline-stub";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const MISSING_DATABASE_URL_MESSAGE =
  "DATABASE_URL is not set. Copy .env.example to .env.local, set DATABASE_URL to your PostgreSQL connection string, then restart (e.g. pnpm dev).";

function isLocalDatabaseUrl(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    return false;
  }

  const match = url.match(/^[a-zA-Z0-9+.-]+:\/\/([^:/?#]+)(?::\d+)?/);
  if (!match) {
    return false;
  }

  const hostname = match[1];
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0" ||
    hostname === "::1" ||
    hostname === "[::1]"
  );
}

function isPrismaConnectionError(error: unknown): boolean {
  const maybeError = error as { code?: string };
  return (
    ["ECONNREFUSED", "P1001", "P1008", "P1010"].includes(
      maybeError.code ?? "",
    ) && (process.env.NODE_ENV !== "production" || isLocalDatabaseUrl())
  );
}

function createPrismaProxy<T extends object>(client: T, offlineClient: T): T {
  const handler: ProxyHandler<T> = {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver);
      const offlineValue = Reflect.get(offlineClient, property);

      if (typeof value === "function") {
        return (...args: unknown[]) => {
          try {
            const result = (value as Function).apply(target, args);
            if (
              result &&
              typeof (result as Promise<unknown>).then === "function"
            ) {
              return (result as Promise<unknown>).catch((error) => {
                if (isPrismaConnectionError(error)) {
                  if (typeof offlineValue === "function") {
                    return (offlineValue as Function).apply(
                      offlineClient,
                      args,
                    );
                  }
                }
                throw error;
              });
            }
            return result;
          } catch (error) {
            if (isPrismaConnectionError(error)) {
              if (typeof offlineValue === "function") {
                return (offlineValue as Function).apply(offlineClient, args);
              }
            }
            throw error;
          }
        };
      }

      if (value && typeof value === "object") {
        const nestedOfflineClient =
          offlineValue && typeof offlineValue === "object"
            ? (offlineValue as T)
            : createOfflinePrismaStub();
        return createPrismaProxy(value as T, nestedOfflineClient);
      }

      return value;
    },
  };

  return new Proxy(client, handler);
}

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL?.trim();

  if (connectionString) {
    const adapter = new PrismaPg({ connectionString });
    return new PrismaClient({ adapter });
  }

  if (process.env.NODE_ENV !== "production") {
    return createOfflinePrismaStub();
  }

  throw new Error(MISSING_DATABASE_URL_MESSAGE);
}

const rawPrisma = globalForPrisma.prisma ?? createPrismaClient();
const offlinePrisma = createOfflinePrismaStub();
export const prisma = createPrismaProxy(rawPrisma, offlinePrisma);

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
