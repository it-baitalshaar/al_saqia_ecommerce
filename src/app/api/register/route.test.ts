import { describe, it, expect, vi, beforeEach } from "vitest";

import { prismaMock } from "@/test/mocks/prisma";

import { POST } from "./route";

vi.mock("bcryptjs", () => ({
  hash: vi.fn().mockResolvedValue("$2a$12$hashedpassword"),
}));

function createRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a user and returns 201", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: "USER",
    });

    const response = await POST(
      createRequest({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      }),
    );

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.user).toEqual({
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
    });
  });

  it("returns 409 for duplicate email", async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: "existing" });

    const response = await POST(
      createRequest({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      }),
    );

    expect(response.status).toBe(409);
    const data = await response.json();
    expect(data.error).toContain("already exists");
  });

  it("returns 400 for invalid input", async () => {
    const response = await POST(
      createRequest({
        name: "",
        email: "bad-email",
        password: "short",
      }),
    );

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBe("Invalid input");
    expect(data.details).toBeDefined();
  });

  it("returns 400 for missing fields", async () => {
    const response = await POST(createRequest({}));
    expect(response.status).toBe(400);
  });

  it("normalizes email to lowercase", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: "USER",
    });

    await POST(
      createRequest({
        name: "Test User",
        email: "Test@Example.COM",
        password: "password123",
      }),
    );

    expect(prismaMock.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: "test@example.com" },
      }),
    );
  });

  it("does not expose password in response", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: "USER",
    });

    const response = await POST(
      createRequest({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      }),
    );

    const data = await response.json();
    expect(data.user.password).toBeUndefined();
    expect(data.user.hashedPassword).toBeUndefined();
  });

  it("hashes password before storing", async () => {
    const { hash } = await import("bcryptjs");
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: "USER",
    });

    await POST(
      createRequest({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      }),
    );

    expect(hash).toHaveBeenCalledWith("password123", 12);
    expect(prismaMock.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          hashedPassword: "$2a$12$hashedpassword",
        }),
      }),
    );
  });
});
