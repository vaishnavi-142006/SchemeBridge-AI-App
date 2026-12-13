import { describe, it, expect } from "vitest";
import { checkEligibility, daysUntil } from "../lib/eligibility";
import { getScheme, type Profile } from "../lib/schemes";

const base: Profile = { name: "A", age: 19, gender: "female", state: "Karnataka", category: "SC", annualIncome: 200000, level: "undergraduate", marksPercent: 85, disability: false, minority: false };

describe("eligibility", () => {
  it("SC student under income limit is eligible for SC post-matric", () => {
    expect(checkEligibility(base, getScheme("nsp-post-matric-sc")!).eligible).toBe(true);
  });
  it("income above limit makes student ineligible", () => {
    const r = checkEligibility({ ...base, annualIncome: 300000 }, getScheme("nsp-post-matric-sc")!);
    expect(r.eligible).toBe(false);
    expect(r.unmet.some((u) => u.includes("income"))).toBe(true);
  });
  it("Pragati is only for girls", () => {
    expect(checkEligibility({ ...base, gender: "male" }, getScheme("aicte-pragati")!).eligible).toBe(false);
  });
  it("Karnataka schemes require Karnataka residence", () => {
    expect(checkEligibility({ ...base, state: "Bihar" }, getScheme("ka-ssp-post-matric")!).eligible).toBe(false);
  });
  it("counts days until deadline", () => {
    expect(daysUntil("2026-12-31", new Date("2026-12-30T12:00:00"))).toBe(2);
  });
});
