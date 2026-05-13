import { describe, it, expect, vi, beforeEach } from "vitest";

import { prismaMock } from "@/test/mocks/prisma";

vi.mock("bcryptjs", () => ({
  compare: vi.fn(),
  hash: vi.fn(),
}));

// Must import after mocks are set up
const { authOptions, BCRYPT_ROUNDS } = await import("./auth");

const credentialsProvider = authOptions.providers[0];

// Extract authorize function from CredentialsProvider
async function authorize(
  credentials: Record<string, string> | undefined,
) {
  // Access the authorize function from the provider options
  const provider = credentialsProvider as unknown as {
    options: { authorize: (credentials: Record<string, string> | undefined) => Promise<unknown> };
  };
  return provider.options.authorize(credentials);
}

describe("auth configuration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("exports BCRYPT_ROUNDS as 12", () => {
    expect(BCRYPT_ROUNDS).toBe(12);
  });

  it("uses JWT session strategy", () => {
    expect(authOptions.session?.strategy).toBe("jwt");
  });

  it("configures custom sign-in page", () => {
    expect(authOptions.pages?.signIn).toBe("/login");
  });

  it("has one credentials provider", () => {
    expect(authOptions.providers).toHaveLength(1);
  });
});

describe("authorize", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns user for valid credentials", async () => {
    const { compare } = await import("bcryptjs");
    vi.mocked(compare).mockResolvedValue(true as never);

    prismaMock.user.findUnique.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: "USER",
      hashedPassword: "$2a$12$hash",
    });

    const result = await authorize({
      email: "test@example.com",
      password: "password123",
    });

    expect(result).toEqual({
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: "USER",
    });
  });

  it("returns null for non-existent user", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    const result = await authorize({
      email: "noone@example.com",
      password: "password123",
    });

    expect(result).toBeNull();
  });

  it("returns null for incorrect password", async () => {
    const { compare } = await import("bcryptjs");
    vi.mocked(compare).mockResolvedValue(false as never);

    prismaMock.user.findUnique.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: "USER",
      hashedPassword: "$2a$12$hash",
    });

    const result = await authorize({
      email: "test@example.com",
      password: "wrong-password",
    });

    expect(result).toBeNull();
  });

  it("returns null for invalid input (bad email)", async () => {
    const result = await authorize({
      email: "not-an-email",
      password: "password123",
    });

    expect(result).toBeNull();
    expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
  });

  it("returns null for undefined credentials", async () => {
    const result = await authorize(undefined);
    expect(result).toBeNull();
  });
});

describe("JWT and session callbacks", () => {
  it("jwt callback adds id and role to token", async () => {
    const jwt = authOptions.callbacks?.jwt;
    if (!jwt) throw new Error("jwt callback not defined");

    const result = await jwt({
      token: { sub: "token-sub" },
      user: { id: "user-1", email: "test@example.com", name: "Test", role: "ADMIN" },
    } as Parameters<typeof jwt>[0]);

    expect(result.id).toBe("user-1");
    expect(result.role).toBe("ADMIN");
  });

  it("session callback copies id and role from token", async () => {
    const session = authOptions.callbacks?.session;
    if (!session) throw new Error("session callback not defined");

    const result = await session({
      session: {
        user: { email: "test@example.com", name: "Test" },
        expires: "2099-01-01",
      },
      token: { id: "user-1", role: "USER", sub: "sub" },
    } as Parameters<typeof session>[0]);

    expect(result.user.id).toBe("user-1");
    expect(result.user.role).toBe("USER");
  });
});
