import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";

import { prismaMock } from "@/test/mocks/prisma";

import { PUT } from "./route";

vi.mock("next-auth", () => ({
  default: vi.fn(),
  getServerSession: vi.fn(),
}));

vi.mock("bcryptjs", () => ({
  compare: vi.fn(),
  hash: vi.fn().mockResolvedValue("$2a$12$newhash"),
}));

const MOCK_SESSION = {
  user: { id: "user-1", email: "test@test.com", name: "Test", role: "USER" },
};

function createRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/account/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("PUT /api/account/profile", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const response = await PUT(createRequest({ type: "profile", name: "X", email: "x@x.com" }));
    expect(response.status).toBe(401);
  });

  it("updates profile name and email", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.update.mockResolvedValue({});

    const response = await PUT(
      createRequest({ type: "profile", name: "New Name", email: "new@test.com" }),
    );

    expect(response.status).toBe(200);
    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { name: "New Name", email: "new@test.com" },
      }),
    );
  });

  it("returns 409 for duplicate email", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.user.findUnique.mockResolvedValue({ id: "other-user" });

    const response = await PUT(
      createRequest({ type: "profile", name: "Test", email: "taken@test.com" }),
    );
    expect(response.status).toBe(409);
  });

  it("changes password with correct current password", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.user.findUnique.mockResolvedValue({ hashedPassword: "$2a$12$oldhash" });
    const { compare } = await import("bcryptjs");
    vi.mocked(compare).mockResolvedValue(true as never);
    prismaMock.user.update.mockResolvedValue({});

    const response = await PUT(
      createRequest({
        type: "password",
        currentPassword: "oldpass123",
        newPassword: "newpass456",
        confirmPassword: "newpass456",
      }),
    );

    expect(response.status).toBe(200);
  });

  it("rejects password change with wrong current password", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.user.findUnique.mockResolvedValue({ hashedPassword: "$2a$12$oldhash" });
    const { compare } = await import("bcryptjs");
    vi.mocked(compare).mockResolvedValue(false as never);

    const response = await PUT(
      createRequest({
        type: "password",
        currentPassword: "wrongpass",
        newPassword: "newpass456",
        confirmPassword: "newpass456",
      }),
    );

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain("incorrect");
  });

  it("returns 400 for invalid request type", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    const response = await PUT(createRequest({ type: "invalid" }));
    expect(response.status).toBe(400);
  });
});
