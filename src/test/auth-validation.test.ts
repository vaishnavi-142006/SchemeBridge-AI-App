import { describe, expect, it } from "vitest";
import { normalizeMobile } from "@/lib/auth-validation";

describe("mobile sign-in validation", () => {
  it("turns a 10-digit Indian mobile number into E.164 format", () => {
    expect(normalizeMobile("98765 43210")).toBe("+919876543210");
  });

  it("keeps an international E.164 mobile number unchanged", () => {
    expect(normalizeMobile("+44 7700 900123")).toBe("+447700900123");
  });

  it("rejects an incomplete mobile number", () => {
    expect(normalizeMobile("98765")).toBeNull();
  });
});
