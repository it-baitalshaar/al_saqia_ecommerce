import { describe, expect, it } from "vitest";

import { normalizeWhatsAppPhoneNumber } from "./whatsapp";

describe("normalizeWhatsAppPhoneNumber", () => {
  it("removes non-digit characters", () => {
    expect(normalizeWhatsAppPhoneNumber("+971-50-123-4567")).toBe(
      "971501234567",
    );
  });

  it("returns digits unchanged", () => {
    expect(normalizeWhatsAppPhoneNumber("15551234567")).toBe("15551234567");
  });
});