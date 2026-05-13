import { vi } from "vitest";

import type { TUserRole } from "@/lib/constants";

interface IMockSession {
  user: {
    id: string;
    email: string;
    name: string;
    role: TUserRole;
  };
  expires: string;
}

export const mockUserSession: IMockSession = {
  user: {
    id: "user-1",
    email: "test@example.com",
    name: "Test User",
    role: "USER",
  },
  expires: "2099-01-01T00:00:00.000Z",
};

export const mockAdminSession: IMockSession = {
  user: {
    id: "admin-1",
    email: "admin@example.com",
    name: "Admin User",
    role: "ADMIN",
  },
  expires: "2099-01-01T00:00:00.000Z",
};

export const mockUseSession = vi.fn();
export const mockSignIn = vi.fn();
export const mockSignOut = vi.fn();
export const mockGetToken = vi.fn();

vi.mock("next-auth/react", () => ({
  useSession: (...args: unknown[]) => mockUseSession(...args),
  signIn: (...args: unknown[]) => mockSignIn(...args),
  signOut: (...args: unknown[]) => mockSignOut(...args),
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("next-auth/jwt", () => ({
  getToken: (...args: unknown[]) => mockGetToken(...args),
}));
