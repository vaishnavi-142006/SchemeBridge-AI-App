import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { FileCheck2, Mic, CalendarClock, Sparkles } from "lucide-react";
import { SCHEMES, STATES, SECTORS, SECTOR_ICONS, type Profile, type Category, type Level } from "@/lib/schemes";
import { matchSchemes } from "@/lib/eligibility";
import { useApp } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { SchemeCard } from "@/components/SchemeCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SchemeBridge AI — Discover government schemes" },
      { name: "description", content: "Check your eligibility for central and Karnataka government schemes, get a document checklist and an AI application plan." },
      { property: "og:title", content: "SchemeBridge AI — Discover government schemes" },
      { property: "og:description", content: "Personalised government scheme matching in English, Hindi and Kannada." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const LEVELS: { v: Level; l: string }[] = [
  { v: "school", l: "School (Class 1–8)" }, { v: "pre-matric", l: "Class 9–10" }, { v: "post-matric", l: "Class 11–12 / PUC" },
  { v: "diploma", l: "Diploma / ITI" }, { v: "undergraduate", l: "Undergraduate" }, { v: "postgraduate", l: "Postgraduate" }, { v: "phd", l: "PhD" },
];
const CATS: Category[] = ["General", "SC", "ST", "OBC", "EWS", "Minority"];
const empty: Profile = { name: "", age: 18, gender: "female", state: "Karnataka", category: "General", annualIncome: 200000, level: "undergraduate", marksPercent: 75, disability: false, minority: false };

const field = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-hidden focus:ring-3 focus:ring-ring/40";

function Index() {
  const { lang, profile, setProfile, ready } = useApp();
  const { user } = useAuth();
  const [draft, setDraft] = useState<Profile | null>(null);
  const form = draft ?? profile ?? empty;
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setDraft({ ...form, [k]: v });
  const results = useMemo(() => (profile ? matchSchemes(profile, SCHEMES) : []), [profile]);
  const eligible = results.filter((r) => r.eligible);
  const others = results.filter((r) => !r.eligible && r.score >= 50);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setProfile(form);
    setDraft(null);
    setTimeout(() => document.getElementById("matches")?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  return (
    <main>
      <section className="grain border-b border-border">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              <Sparkles className="size-3.5" /> {SCHEMES.length} central & Karnataka schemes · catalogue entries
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.05] text-ink sm:text-5xl lg:text-6xl">{t(lang, "heroTitle")}</h1>
            <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">{t(lang, "heroSub")}</p>
            <div className="mt-6 flex flex-wrap gap-3"><Link to="/search" className="rounded-full bg-saffron px-5 py-3 font-semibold text-saffron-foreground">Explore all schemes →</Link><Link to="/assistant" className="rounded-full border border-border px-5 py-3">✦ Ask AI Assistant</Link></div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { i: Mic, h: "Voice in ಕನ್ನಡ · हिंदी · English", d: "Ask questions by speaking" },
                { i: FileCheck2, h: "Document check", d: "Photo upload, AI reads & verifies" },
                { i: CalendarClock, h: "Deadline reminders", d: "Add to your phone calendar" },
                { i: Sparkles, h: "Application plan", d: "Step-by-step, dated plan" },
              ].map(({ i: I, h, d }) => (
                <li key={h} className="flex gap-3 rounded-xl border border-border bg-card/70 p-3">
                  <I className="mt-0.5 size-5 shrink-0 text-saffron" />
                  <div className="min-w-0"><p className="text-sm font-semibold text-ink">{h}</p><p className="text-xs text-muted-foreground">{d}</p></div>
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={submit} className="rounded-3xl border border-border bg-card p-6 shadow-lg" aria-label={t(lang, "yourProfile")}>
            <h2 className="text-2xl font-semibold text-ink">{t(lang, "yourProfile")}</h2>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <label className="col-span-2 text-sm">Full name
                <input className={field} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="As on Aadhaar" />
              </label>
              <label className="text-sm">Age
                <input type="number" min={5} max={120} className={field} value={form.age} onChange={(e) => set("age", Number(e.target.value))} />
              </label>
              <label className="text-sm">Gender
                <select className={field} value={form.gender} onChange={(e) => set("gender", e.target.value as Profile["gender"])}>
                  <option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
                </select>
              </label>
              <label className="text-sm">State
                <select className={field} value={form.state} onChange={(e) => set("state", e.target.value)}>
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label className="text-sm">Category
                <select className={field} value={form.category} onChange={(e) => set("category", e.target.value as Category)}>
                  {CATS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="col-span-2 text-sm">Current course
                <select className={field} value={form.level} onChange={(e) => set("level", e.target.value as Level)}>
                  {LEVELS.map((l) => <option key={l.v} value={l.v}>{l.l}</option>)}
                </select>
              </label>
              <label className="text-sm">Family income / year (₹)
                <input type="number" min={0} step={10000} className={field} value={form.annualIncome} onChange={(e) => set("annualIncome", Number(e.target.value))} />
              </label>
              <label className="text-sm">Last exam marks (%)
                <input type="number" min={0} max={100} className={field} value={form.marksPercent} onChange={(e) => set("marksPercent", Number(e.target.value))} />
              </label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.disability} onChange={(e) => set("disability", e.target.checked)} className="size-4 accent-primary" /> Disability (40%+)</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.minority} onChange={(e) => set("minority", e.target.checked)} className="size-4 accent-primary" /> Minority community</label>
            </div>
            <button type="submit" className="mt-6 w-full rounded-full bg-saffron px-5 py-3 font-semibold text-saffron-foreground hover:brightness-95">{t(lang, "check")}</button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              {user ? "Saved to your account." : <>Saved only on this device. <Link to="/auth" className="text-primary underline">Sign in</Link> to keep it in your account.</>}
            </p>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12"><h2 className="text-3xl font-bold text-ink">Explore government scheme categories</h2><div className="mt-6 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">{SECTORS.map((sector,i) => <a key={sector} href={`/search?category=${encodeURIComponent(sector)}`} className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:shadow-md"><span className="text-3xl">{SECTOR_ICONS[i]}</span><h3 className="mt-3 font-semibold text-ink">{sector}</h3><p className="text-xs text-muted-foreground">{SCHEMES.filter(s=>s.sector===sector).length} entries →</p></a>)}</div></section>
      {ready && profile && (
        <section id="matches" className="mx-auto max-w-6xl px-4 py-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl font-bold text-ink">{t(lang, "matches")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{eligible.length} potential matches · {others.length} close matches</p>
            </div>
            <Link to="/assistant" className="rounded-full border border-border px-4 py-2 text-sm hover:bg-muted">Not sure? Ask the assistant →</Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {eligible.map((m) => <SchemeCard key={m.scheme.id} m={m} />)}
          </div>
          {others.length > 0 && (
            <>
              <h3 className="mt-12 text-xl font-semibold text-ink">Close matches — check what's missing</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{others.map((m) => <SchemeCard key={m.scheme.id} m={m} />)}</div>
            </>
          )}
        </section>
      )}
    </main>
  );
}
