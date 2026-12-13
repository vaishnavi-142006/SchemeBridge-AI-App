import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarPlus } from "lucide-react";
import { SCHEMES } from "@/lib/schemes";
import { daysUntil } from "@/lib/eligibility";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";
import { downloadIcs } from "@/lib/ics";

export const Route = createFileRoute("/deadlines")({
  head: () => ({
    meta: [
      { title: "My deadlines — SchemeBridge AI" },
      { name: "description", content: "Track scholarship deadlines and add reminders to your calendar." },
      { property: "og:title", content: "My deadlines — SchemeBridge AI" },
      { property: "og:description", content: "Never miss a scholarship deadline." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Deadlines,
});

function Deadlines() {
  const { lang, saved, toggleSaved, docs, ready } = useApp();
  const list = SCHEMES.filter((s) => saved.includes(s.id)).sort((a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999"));
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold text-ink">{t(lang, "navReminders")}</h1>
        {list.length > 0 && (
          <button type="button" onClick={() => downloadIcs(list)} className="inline-flex items-center gap-2 rounded-full bg-saffron px-4 py-2 text-sm font-semibold text-saffron-foreground">
            <CalendarPlus className="size-4" /> Add all to calendar
          </button>
        )}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Calendar reminders alert you 7 days and 1 day before each deadline.</p>
      {ready && list.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No reminders yet. Tap the bell on any scheme. <Link to="/" className="underline">Find schemes</Link>
        </div>
      )}
      <ul className="mt-6 space-y-3">
        {list.map((s) => {
          const d = daysUntil(s.deadline);
          const ready = Math.round(((docs[s.id]?.length ?? 0) / s.documents.length) * 100);
          return (
            <li key={s.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-4">
              <div className={`grid size-14 place-items-center rounded-xl text-center ${d !== null && d < 30 ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground"}`}>
                <div><p className="font-display text-xl font-bold leading-none">{d === null ? "—" : Math.max(d, 0)}</p><p className="text-[10px]">days</p></div>
              </div>
              <div className="min-w-0">
                <Link to="/scheme/$id" params={{ id: s.id }} className="block truncate font-semibold text-ink hover:underline">{s.name}</Link>
                <p className="text-xs text-muted-foreground">{s.deadline ? new Date(s.deadline).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "Rolling / see portal"} · documents {ready}% ready</p>
              </div>
              <div className="flex flex-col items-end gap-1"><a href={s.applyUrl} target="_blank" rel="noreferrer" className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">Apply</a><button type="button" onClick={() => toggleSaved(s.id)} className="text-xs text-muted-foreground underline">Remove</button></div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
