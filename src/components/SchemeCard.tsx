import { Link } from "@tanstack/react-router";
import { Bell, BellRing, CheckCircle2, CircleDashed } from "lucide-react";
import type { MatchResult } from "@/lib/eligibility";
import { daysUntil } from "@/lib/eligibility";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";

export function SchemeCard({ m, showMatch = true }: { m: MatchResult; showMatch?: boolean }) {
  const { lang, saved, toggleSaved } = useApp();
  const s = m.scheme;
  const days = daysUntil(s.deadline);
  const on = saved.includes(s.id);
  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        {showMatch ? <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${m.eligible ? "bg-success/15 text-success" : "bg-accent text-accent-foreground"}`}>
          {m.eligible ? <CheckCircle2 className="size-3.5" /> : <CircleDashed className="size-3.5" />}
          {s.preliminary ? "Needs official review" : m.eligible ? t(lang, "eligible") : `${t(lang, "partial")} · ${m.score}%`}
        </span> : <span />}
        <span className="shrink-0 text-xs capitalize text-muted-foreground">{s.sector ?? s.type.replace("-", " ")}</span>
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-ink">{s.name}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{s.provider}</p>
      <p className="mt-3 text-sm font-medium text-primary">{s.benefit}</p>
      {showMatch && m.unmet.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Not met: {m.unmet.join(", ")}</p>}
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <span className={`text-xs font-semibold ${days !== null && days < 30 ? "text-destructive" : "text-muted-foreground"}`}>
          {days === null ? "Check portal" : days > 0 ? `${days} ${t(lang, "daysLeft")}` : "Listed deadline passed"}
        </span>
        <div className="flex gap-2">
          <button type="button" onClick={() => toggleSaved(s.id)} aria-label={on ? t(lang, "reminding") : t(lang, "remind")}
            className={`grid size-9 place-items-center rounded-full border ${on ? "border-saffron bg-saffron/20 text-saffron-foreground" : "border-border text-muted-foreground"}`}>
            {on ? <BellRing className="size-4" /> : <Bell className="size-4" />}
          </button>
          <Link to="/scheme/$id" params={{ id: s.id }} className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Apply guide →
          </Link>
        </div>
      </div>
    </article>
  );
}
