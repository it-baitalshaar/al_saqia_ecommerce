import { describe, it, expect, beforeEach } from "vitest";
import { screen } from "@testing-library/react";

import {
  mockUseSession,
  mockUserSession,
  mockAdminSession,
} from "@/test/mocks/next-auth";
import { renderWithProviders } from "@/test/helpers";

import { UserNav } from "./UserNav";

// base-ui DropdownMenu uses Portal + Floating UI positioning
// which doesn't work in jsdom. We test rendering states and
// leave dropdown interaction for e2e tests.

describe("UserNav", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows loading skeleton when session is loading", () => {
    mockUseSession.mockReturnValue({ data: null, status: "loading" });

    const { container } = renderWithProviders(<UserNav />);

    expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
  });

  it("shows sign-in button linking to /login when unauthenticated", () => {
    mockUseSession.mockReturnValue({ data: null, status: "unauthenticated" });

    renderWithProviders(<UserNav />);

    const signInEl = screen.getByRole("button", { name: /sign in/i });
    expect(signInEl).toHaveAttribute("href", "/login");
  });

  it("does not show sign-in link when authenticated", () => {
    mockUseSession.mockReturnValue({
      data: mockUserSession,
      status: "authenticated",
    });

    renderWithProviders(<UserNav />);

    expect(screen.queryByRole("link", { name: /sign in/i })).not.toBeInTheDocument();
  });

  it("shows user initials when authenticated", () => {
    mockUseSession.mockReturnValue({
      data: mockUserSession,
      status: "authenticated",
    });

    renderWithProviders(<UserNav />);

    expect(screen.getByText("TU")).toBeInTheDocument();
  });

  it("computes initials correctly for single-word name", () => {
    mockUseSession.mockReturnValue({
      data: {
        ...mockUserSession,
        user: { ...mockUserSession.user, name: "Alice" },
      },
      status: "authenticated",
    });

    renderWithProviders(<UserNav />);

    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("renders dropdown trigger with user-menu label", () => {
    mockUseSession.mockReturnValue({
      data: mockUserSession,
      status: "authenticated",
    });

    renderWithProviders(<UserNav />);

    expect(screen.getByRole("button", { name: /user menu/i })).toBeInTheDocument();
  });

  it("renders dropdown trigger for admin user", () => {
    mockUseSession.mockReturnValue({
      data: mockAdminSession,
      status: "authenticated",
    });

    renderWithProviders(<UserNav />);

    expect(screen.getByText("AU")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /user menu/i })).toBeInTheDocument();
  });

  it("does not show skeleton when unauthenticated", () => {
    mockUseSession.mockReturnValue({ data: null, status: "unauthenticated" });

    const { container } = renderWithProviders(<UserNav />);

    expect(container.querySelector(".animate-pulse")).not.toBeInTheDocument();
  });
});
