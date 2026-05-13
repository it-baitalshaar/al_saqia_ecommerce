import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";

import { prismaMock } from "@/test/mocks/prisma";

import { GET, POST } from "./route";

vi.mock("next-auth", () => ({
  default: vi.fn(),
  getServerSession: vi.fn(),
}));

const MOCK_SESSION = {
  user: { id: "user-1", email: "test@test.com", name: "Test", role: "USER" },
};

function createRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/account/addresses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("GET /api/account/addresses", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const response = await GET();
    expect(response.status).toBe(401);
  });

  it("returns user addresses", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.address.findMany.mockResolvedValue([
      { id: "addr-1", fullName: "John", isDefault: true },
    ]);

    const response = await GET();
    const data = await response.json();
    expect(data.addresses).toHaveLength(1);
  });
});

describe("POST /api/account/addresses", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const response = await POST(createRequest({}));
    expect(response.status).toBe(401);
  });

  it("creates address successfully", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.address.create.mockResolvedValue({ id: "addr-new" });

    const response = await POST(
      createRequest({
        fullName: "John Doe",
        line1: "123 Main St",
        city: "Springfield",
        state: "IL",
        postalCode: "62701",
        country: "US",
      }),
    );

    expect(response.status).toBe(201);
  });

  it("unsets other defaults when creating with isDefault", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.address.updateMany.mockResolvedValue({});
    prismaMock.address.create.mockResolvedValue({ id: "addr-new" });

    await POST(
      createRequest({
        fullName: "John",
        line1: "123 St",
        city: "City",
        state: "ST",
        postalCode: "12345",
        country: "US",
        isDefault: true,
      }),
    );

    expect(prismaMock.address.updateMany).toHaveBeenCalled();
  });

  it("returns 400 for invalid input", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    const response = await POST(createRequest({ fullName: "" }));
    expect(response.status).toBe(400);
  });
});
