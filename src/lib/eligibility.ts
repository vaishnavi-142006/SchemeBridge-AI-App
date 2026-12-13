import type { Profile, Scheme } from "./schemes";

export interface MatchResult {
  scheme: Scheme;
  eligible: boolean;
  score: number; // 0-100, share of criteria met
  met: string[];
  unmet: string[];
}

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function checkEligibility(p: Profile, s: Scheme): MatchResult {
  const met: string[] = [];
  const unmet: string[] = [];
  const r = s.rules;
  const push = (ok: boolean, label: string) => (ok ? met : unmet).push(label);

  if (r.levels) push(r.levels.includes(p.level), "Course level");
  if (r.categories) {
    const ok = r.categories.includes(p.category) || (r.categories.includes("Minority") && p.minority);
    push(ok, `Category: ${r.categories.join("/")}`);
  }
  if (r.maxIncome !== undefined) push(p.annualIncome <= r.maxIncome, `Family income ≤ ${inr(r.maxIncome)}`);
  if (r.minMarks !== undefined) push(p.marksPercent >= r.minMarks, `Marks ≥ ${r.minMarks}%`);
  if (r.states) push(r.states.includes(p.state), `Resident of ${r.states.join("/")}`);
  if (r.gender) push(r.gender.includes(p.gender), "Gender criterion");
  if (r.disability) push(p.disability, "Disability 40%+");
  if (r.minority) push(p.minority, "Minority community");
  if (r.maxAge !== undefined) push(p.age <= r.maxAge, `Age ≤ ${r.maxAge}`);

  if (r.minAge !== undefined) push(p.age >= r.minAge, `Age ≥ ${r.minAge}`);
  if (s.preliminary) unmet.push("Additional official eligibility criteria require review");
  const total = met.length + unmet.length;
  const score = total === 0 ? 100 : Math.round((met.length / total) * 100);
  return { scheme: s, eligible: unmet.length === 0, score, met, unmet };
}

export function matchSchemes(p: Profile, schemes: Scheme[]): MatchResult[] {
  return schemes
    .map((s) => checkEligibility(p, s))
    .sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score);
}

export function daysUntil(iso: string | null, now: Date = new Date()): number | null {
  if (!iso) return null;
  const d = new Date(iso + "T23:59:59");
  return Math.ceil((d.getTime() - now.getTime()) / 86400000);
}
