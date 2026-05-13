import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";

import { prismaMock } from "@/test/mocks/prisma";

import { PUT, DELETE } from "./route";

vi.mock("next-auth", () => ({
  default: vi.fn(),
  getServerSession: vi.fn(),
}));

const MOCK_SESSION = {
  user: { id: "user-1", email: "test@test.com", name: "Test", role: "USER" },
};

const makeParams = (id: string) => Promise.resolve({ id });

function createPutRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/account/addresses/addr-1", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function createDeleteRequest(): Request {
  return new Request("http://localhost:3000/api/account/addresses/addr-1", {
    method: "DELETE",
  });
}

describe("PUT /api/account/addresses/[id]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const response = await PUT(createPutRequest({}), {
      params: makeParams("addr-1"),
    });
    expect(response.status).toBe(401);
  });

  it("returns 404 when address not owned", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.address.findUnique.mockResolvedValue({
      id: "addr-1",
      userId: "other-user",
    });

    const response = await PUT(createPutRequest({ fullName: "Updated" }), {
      params: makeParams("addr-1"),
    });
    expect(response.status).toBe(404);
  });

  it("updates address successfully", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.address.findUnique.mockResolvedValue({
      id: "addr-1",
      userId: "user-1",
    });
    prismaMock.address.update.mockResolvedValue({ id: "addr-1" });

    const response = await PUT(createPutRequest({ fullName: "Updated Name" }), {
      params: makeParams("addr-1"),
    });
    expect(response.status).toBe(200);
  });
});

describe("DELETE /api/account/addresses/[id]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const response = await DELETE(createDeleteRequest(), {
      params: makeParams("addr-1"),
    });
    expect(response.status).toBe(401);
  });

  it("returns 404 when address not owned", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.address.findUnique.mockResolvedValue(null);

    const response = await DELETE(createDeleteRequest(), {
      params: makeParams("addr-1"),
    });
    expect(response.status).toBe(404);
  });

  it("deletes address successfully", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.address.findUnique.mockResolvedValue({
      id: "addr-1",
      userId: "user-1",
    });
    prismaMock.address.delete.mockResolvedValue({});

    const response = await DELETE(createDeleteRequest(), {
      params: makeParams("addr-1"),
    });
    expect(response.status).toBe(200);
  });
});
