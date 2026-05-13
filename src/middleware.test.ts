import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";

import { mockGetToken } from "@/test/mocks/next-auth";

import { middleware } from "./middleware";

function createRequest(pathname: string): NextRequest {
  return new NextRequest(new URL(pathname, "http://localhost:3000"));
}

describe("middleware", () => {
  beforeEach(() => {
    mockGetToken.mockReset();
  });

  describe("/account routes", () => {
    it("redirects to /login when no token", async () => {
      mockGetToken.mockResolvedValue(null);

      const response = await middleware(createRequest("/account"));

      expect(response.status).toBe(307);
      const location = response.headers.get("location");
      expect(location).toContain("/login");
      expect(location).toContain("callbackUrl=%2Faccount");
    });

    it("allows access with valid token", async () => {
      mockGetToken.mockResolvedValue({ id: "user-1", role: "USER" });

      const response = await middleware(createRequest("/account"));

      expect(response.status).toBe(200);
    });

    it("redirects /account/orders without token", async () => {
      mockGetToken.mockResolvedValue(null);

      const response = await middleware(createRequest("/account/orders"));

      expect(response.status).toBe(307);
      const location = response.headers.get("location");
      expect(location).toContain("/login");
    });
  });

  describe("/admin routes", () => {
    it("redirects to /login when no token", async () => {
      mockGetToken.mockResolvedValue(null);

      const response = await middleware(createRequest("/admin"));

      expect(response.status).toBe(307);
      const location = response.headers.get("location");
      expect(location).toContain("/login");
    });

    it("redirects to / when user role is not ADMIN", async () => {
      mockGetToken.mockResolvedValue({ id: "user-1", role: "USER" });

      const response = await middleware(createRequest("/admin"));

      expect(response.status).toBe(307);
      const location = response.headers.get("location");
      expect(location).toContain("localhost:3000/");
      expect(location).not.toContain("/login");
    });

    it("allows access with ADMIN role", async () => {
      mockGetToken.mockResolvedValue({ id: "admin-1", role: "ADMIN" });

      const response = await middleware(createRequest("/admin"));

      expect(response.status).toBe(200);
    });
  });

  describe("/api/admin routes", () => {
    it("returns 401 when no token", async () => {
      mockGetToken.mockResolvedValue(null);

      const response = await middleware(createRequest("/api/admin/dashboard"));

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe("Unauthorized");
    });

    it("returns 403 when role is not ADMIN", async () => {
      mockGetToken.mockResolvedValue({ id: "user-1", role: "USER" });

      const response = await middleware(createRequest("/api/admin/dashboard"));

      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toBe("Forbidden");
    });

    it("allows access with ADMIN role", async () => {
      mockGetToken.mockResolvedValue({ id: "admin-1", role: "ADMIN" });

      const response = await middleware(createRequest("/api/admin/dashboard"));

      expect(response.status).toBe(200);
    });
  });

  describe("public routes", () => {
    it("passes through for /products", async () => {
      mockGetToken.mockResolvedValue(null);

      const response = await middleware(createRequest("/products"));

      expect(response.status).toBe(200);
    });

    it("passes through for /login", async () => {
      mockGetToken.mockResolvedValue(null);

      const response = await middleware(createRequest("/login"));

      expect(response.status).toBe(200);
    });
  });
});
