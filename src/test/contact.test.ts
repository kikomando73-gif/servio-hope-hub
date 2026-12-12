import { describe, expect, it } from "vitest";
import { contactAddress, verifiedMapUrl, whatsappUrl } from "@/lib/contact";
import { hasHumanSubmissionTiming } from "@/lib/messages";

describe("contact details", () => {
  it("creates WhatsApp links only from a valid international-length number", () => {
    expect(whatsappUrl("+256 700 123 456")).toBe("https://wa.me/256700123456");
    expect(whatsappUrl("123")).toBeNull();
  });

  it("shows a map only for an explicitly verified saved address", () => {
    const settings = { address: "Plot 1, Main Street", district: "Kampala", country: "Uganda", map_verified: false };
    expect(verifiedMapUrl(settings)).toBeNull();
    expect(verifiedMapUrl({ ...settings, map_verified: true })).toContain("Plot%201");
  });

  it("does not invent missing address lines", () => {
    expect(contactAddress({ address: null, district: null, country: "Uganda" })).toBe("Uganda");
  });
});

describe("contact spam timing", () => {
  it("rejects instantaneous automated submissions", () => {
    expect(hasHumanSubmissionTiming(10_000, 12_999)).toBe(false);
  });

  it("accepts a submission after three seconds", () => {
    expect(hasHumanSubmissionTiming(10_000, 13_000)).toBe(true);
  });
});
