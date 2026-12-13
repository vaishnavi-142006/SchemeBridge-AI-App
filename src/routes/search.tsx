import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { SCHEMES, SECTORS } from "@/lib/schemes";
import { checkEligibility } from "@/lib/eligibility";
import { useApp } from "@/lib/store";
import { SchemeCard } from "@/components/SchemeCard";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "Search government schemes — SchemeBridge AI" },
      { name: "description", content: "Search central and Karnataka government schemes with 2026-27 last dates and apply links." },
      { property: "og:title", content: "Search government schemes — SchemeBridge AI" },
      { property: "og:description", content: "All schemes with official apply links." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({ category: typeof search.category === "string" ? search.category : undefined }),
  component: SearchPage,
});

const TYPES = ["all", ...SECTORS];

function SearchPage() {
  const { profile } = useApp();
  const [q, setQ] = useState("");
  const { category } = Route.useSearch();
  const [type, setType] = useState(category ?? "all");
  const [government, setGovernment] = useState("all");
  const [status, setStatus] = useState("all");
  const results = useMemo(() => {
    const term = q.toLowerCase().trim();
    return SCHEMES.filter((s) => (type === "all" || s.sector === type) &&
      (government === "all" || s.government === government) && (status === "all" || (status === "unknown" ? !s.deadline : !!s.deadline && (status === "past" ? s.deadline < new Date().toISOString().slice(0,10) : s.deadline >= new Date().toISOString().slice(0,10)))) &&
      (!term || [s.sector, s.name, s.provider, s.summary, s.benefit, ...s.eligibility].join(" ").toLowerCase().includes(term)));
  }, [q, type, government, status]);
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-ink">Search schemes</h1>
      <div className="mt-5 flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2">
        <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try 'girls', 'engineering', 'SC', 'Karnataka'…" aria-label="Search schemes" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {TYPES.map((x) => (
          <button key={x} type="button" onClick={() => setType(x)} aria-pressed={type === x}
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${type === x ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{x.replace("-", " ")}</button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-3"><select aria-label="Government" value={government} onChange={e=>setGovernment(e.target.value)} className="rounded-lg border border-border bg-card p-2"><option value="all">All governments</option><option>Central</option><option>Karnataka State</option></select><select aria-label="Application status" value={status} onChange={e=>setStatus(e.target.value)} className="rounded-lg border border-border bg-card p-2"><option value="all">All dates</option><option value="unknown">Check portal</option><option value="past">Listed deadline passed</option><option value="dated">Before listed deadline</option></select><button onClick={()=>{setQ("");setType("all");setGovernment("all");setStatus("all")}} className="text-sm underline">Reset filters</button></div>
      <p className="mt-4 text-sm text-muted-foreground">{results.length} schemes</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((s) => <SchemeCard key={s.id} m={profile ? checkEligibility(profile, s) : { scheme: s, eligible: false, score: 0, met: [], unmet: [] }} showMatch={!!profile} />)}
      </div>
    </main>
  );
}
