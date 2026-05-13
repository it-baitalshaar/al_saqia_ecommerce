import { describe, it, expect } from "vitest";

import { profileUpdateSchema, passwordChangeSchema } from "./account";

describe("profileUpdateSchema", () => {
  it("accepts valid name and email", () => {
    const result = profileUpdateSchema.safeParse({
      name: "John Doe",
      email: "john@example.com",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short name", () => {
    const result = profileUpdateSchema.safeParse({
      name: "A",
      email: "john@example.com",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = profileUpdateSchema.safeParse({
      name: "John",
      email: "bad",
    });
    expect(result.success).toBe(false);
  });

  it("rejects long name", () => {
    const result = profileUpdateSchema.safeParse({
      name: "A".repeat(101),
      email: "john@example.com",
    });
    expect(result.success).toBe(false);
  });
});

describe("passwordChangeSchema", () => {
  it("accepts valid password change", () => {
    const result = passwordChangeSchema.safeParse({
      currentPassword: "oldpass123",
      newPassword: "newpass456",
      confirmPassword: "newpass456",
    });
    expect(result.success).toBe(true);
  });

  it("rejects mismatched passwords", () => {
    const result = passwordChangeSchema.safeParse({
      currentPassword: "oldpass123",
      newPassword: "newpass456",
      confirmPassword: "different789",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short current password", () => {
    const result = passwordChangeSchema.safeParse({
      currentPassword: "short",
      newPassword: "newpass456",
      confirmPassword: "newpass456",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short new password", () => {
    const result = passwordChangeSchema.safeParse({
      currentPassword: "oldpass123",
      newPassword: "short",
      confirmPassword: "short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects new password over 128 characters", () => {
    const long = "a".repeat(129);
    const result = passwordChangeSchema.safeParse({
      currentPassword: "oldpass123",
      newPassword: long,
      confirmPassword: long,
    });
    expect(result.success).toBe(false);
  });
});
