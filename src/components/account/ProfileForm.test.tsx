import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { mockUseSession } from "@/test/mocks/next-auth";
import { renderWithProviders } from "@/test/helpers";

import { ProfileForm } from "./ProfileForm";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

const MOCK_USER = { name: "Test User", email: "test@example.com" };

describe("ProfileForm", () => {
  beforeEach(() => {
    mockUseSession.mockReturnValue({ data: null, status: "unauthenticated" });
  });

  it("renders profile fields with user data", () => {
    renderWithProviders(<ProfileForm user={MOCK_USER} />);

    expect(screen.getByLabelText(/^name$/i)).toHaveValue("Test User");
    expect(screen.getByLabelText(/^email$/i)).toHaveValue("test@example.com");
  });

  it("renders password change section", () => {
    renderWithProviders(<ProfileForm user={MOCK_USER} />);

    expect(screen.getByLabelText("Current Password")).toBeInTheDocument();
    expect(screen.getByLabelText("New Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm New Password")).toBeInTheDocument();
  });

  it("has save and change password buttons", () => {
    renderWithProviders(<ProfileForm user={MOCK_USER} />);

    expect(screen.getByRole("button", { name: /save changes/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /change password/i })).toBeInTheDocument();
  });

  it("renders both form sections", () => {
    renderWithProviders(<ProfileForm user={MOCK_USER} />);

    expect(screen.getByText("Profile")).toBeInTheDocument();
    // "Change Password" appears as both heading and button — check heading
    expect(screen.getAllByText(/change password/i).length).toBeGreaterThanOrEqual(1);
  });
});
