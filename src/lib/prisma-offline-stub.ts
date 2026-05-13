import type { PrismaClient } from "@/generated/prisma/client";
import { Prisma } from "@/generated/prisma/client";

function throwRecordNotFound(): never {
  throw new Prisma.PrismaClientKnownRequestError(
    "Record not found for offline Prisma stub.",
    {
      code: "P2025",
      clientVersion: "offline-stub",
    },
  );
}

function offlineWriteError(): Error {
  return new Error(
    "DATABASE_URL is not set: cannot write data. Add DATABASE_URL to .env.local when your database is ready.",
  );
}

function createModelHandlers(): Record<
  string,
  (...args: unknown[]) => unknown
> {
  return {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    findUniqueOrThrow: async () => throwRecordNotFound(),
    findFirstOrThrow: async () => throwRecordNotFound(),
    count: async () => 0,
    aggregate: async () => ({
      _sum: {},
      _avg: {},
      _min: {},
      _max: {},
      _count: {},
    }),
    groupBy: async () => [],
    create: async () => {
      throw offlineWriteError();
    },
    createMany: async () => ({ count: 0 }),
    createManyAndReturn: async () => [],
    update: async () => {
      throw offlineWriteError();
    },
    updateMany: async () => ({ count: 0 }),
    updateManyAndReturn: async () => [],
    upsert: async () => {
      throw offlineWriteError();
    },
    delete: async () => {
      throw offlineWriteError();
    },
    deleteMany: async () => ({ count: 0 }),
  };
}

function createModelDelegate(): object {
  const handlers = createModelHandlers();
  return new Proxy(handlers, {
    get(target, prop: string | symbol) {
      if (typeof prop === "symbol") {
        return undefined;
      }
      const fn = target[prop];
      if (typeof fn === "function") {
        return fn.bind(target);
      }
      return undefined;
    },
  });
}

function getRootDollarMethod(
  key: string,
  buildRoot: () => PrismaClient,
): (...args: unknown[]) => unknown {
  if (key === "$connect" || key === "$disconnect") {
    return async () => undefined;
  }
  if (key === "$transaction") {
    return async (arg: unknown) => {
      if (typeof arg === "function") {
        return arg(buildRoot());
      }
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      return undefined;
    };
  }
  if (
    key === "$executeRaw" ||
    key === "$queryRaw" ||
    key === "$executeRawUnsafe" ||
    key === "$queryRawUnsafe"
  ) {
    return async () => [];
  }
  return () => undefined;
}

/**
 * No-op Prisma client for local UI exploration when DATABASE_URL is unset.
 * Reads resolve to empty/null; writes throw. Not used in production builds.
 */
export function createOfflinePrismaStub(): PrismaClient {
  const buildRoot = (): PrismaClient =>
    new Proxy({} as PrismaClient, {
      get(_, prop: string | symbol) {
        const key = String(prop);
        if (key.startsWith("$")) {
          return getRootDollarMethod(key, buildRoot);
        }
        return createModelDelegate();
      },
    });

  return buildRoot();
}
