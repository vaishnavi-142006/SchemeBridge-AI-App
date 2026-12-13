import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState, type ChangeEvent } from "react";
import { ExternalLink, Upload, Loader2, ShieldCheck, AlertTriangle, XCircle, Bell, BellRing } from "lucide-react";
import { toast } from "sonner";
import { getScheme } from "@/lib/schemes";
import { checkEligibility, daysUntil } from "@/lib/eligibility";
import { useApp, profileSummary } from "@/lib/store";
import { t } from "@/lib/i18n";
import { makePlan, verifyDocument } from "@/lib/ai.functions";
import { downloadIcs } from "@/lib/ics";

export const Route = createFileRoute("/scheme/$id")({
  loader: ({ params }) => {
    const s = getScheme(params.id);
    if (!s) throw notFound();
    return { id: s.id };
  },
  head: ({ loaderData }) => {
    const s = loaderData ? getScheme(loaderData.id) : undefined;
    const title = s ? `${s.name} — eligibility, documents & plan | SchemeBridge AI` : "Scheme | SchemeBridge AI";
    const desc = s ? s.summary : "Government scheme details";
    return { meta: [{ title }, { name: "description", content: desc }, { property: "og:title", content: title }, { property: "og:description", content: desc }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" }] };
  },
  component: SchemePage,
  notFoundComponent: () => <div className="p-16 text-center">Scheme not found. <Link to="/" className="underline">Back</Link></div>,
  errorComponent: () => <div className="p-16 text-center">Could not load this scheme.</div>,
});

function toDataUrl(file: File, max = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = img.width * scale; c.height = img.height * scale;
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

function SchemePage() {
  const { id } = Route.useLoaderData();
  const s = getScheme(id)!;
  const { lang, profile, docs, toggleDoc, saved, toggleSaved } = useApp();
  const have = docs[s.id] ?? [];
  const match = profile ? checkEligibility(profile, s) : null;
  const days = daysUntil(s.deadline);
  const pct = Math.round((have.length / s.documents.length) * 100);

  const planFn = useServerFn(makePlan);
  const plan = useMutation({ mutationFn: planFn, onError: (e) => toast.error(e.message) });
  const verifyFn = useServerFn(verifyDocument);
  const [docType, setDocType] = useState(s.documents[0] ?? "");
  const [preview, setPreview] = useState<string | null>(null);
  const verify = useMutation({
    mutationFn: verifyFn,
    onSuccess: (r) => { if (r.status === "complete" && !have.includes(docType)) toggleDoc(s.id, docType); },
    onError: (e) => toast.error(e.message),
  });

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) { toast.error("Please upload a photo (JPG or PNG) of the document."); return; }
    const url = await toDataUrl(f);
    setPreview(url);
    verify.mutate({ data: { expected: docType, lang, image: url, applicantName: profile?.name ?? "" } });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← All matches</Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="text-sm text-muted-foreground">{s.provider}</p>
          <h1 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">{s.name}</h1>
          <p className="mt-3 text-lg font-medium text-primary">{s.benefit}</p>
          <p className="mt-3 text-muted-foreground">{s.summary}</p>
          <a href={s.sourceUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline underline-offset-4">
            Official source: {s.sourceName} <ExternalLink className="size-3.5" />
          </a>

          <section className="mt-8 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-xl font-semibold text-ink">Eligibility</h2>
            {match ? (
              <div className="mt-3 space-y-1.5 text-sm">
                {match.met.map((m) => <p key={m} className="text-success">✓ {m}</p>)}
                {match.unmet.map((m) => <p key={m} className="text-destructive">✗ {m}</p>)}
              </div>
            ) : <p className="mt-2 text-sm text-muted-foreground"><Link to="/" className="underline">Fill your profile</Link> to check personally.</p>}
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{s.eligibility.map((e) => <li key={e}>{e}</li>)}</ul>
          </section>

          <section className="mt-6 rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-ink">{t(lang, "docs")}</h2>
              <span className="text-sm font-semibold text-primary">{pct}% ready</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-saffron transition-all" style={{ width: `${pct}%` }} /></div>
            <ul className="mt-4 space-y-2">
              {s.documents.map((d) => (
                <li key={d}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
                    <input type="checkbox" checked={have.includes(d)} onChange={() => toggleDoc(s.id, d)} className="size-4 accent-primary" />
                    <span className={have.includes(d) ? "text-muted-foreground line-through" : ""}>{d}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-xl font-semibold text-ink">{t(lang, "verify")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Upload a clear photo. AI reads the text and checks it's the right, valid document.</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <select aria-label="Document type" value={docType} onChange={(e) => setDocType(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
                {s.documents.map((d) => <option key={d}>{d}</option>)}
              </select>
              <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                {verify.isPending ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Upload photo
                <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={onFile} disabled={verify.isPending} />
              </label>
            </div>
            {preview && (
              <div className="mt-4 grid gap-4 sm:grid-cols-[140px_1fr]">
                <img src={preview} alt="Uploaded document" className="h-36 w-full rounded-lg border border-border object-cover" />
                {verify.isPending && <p className="text-sm text-muted-foreground">Reading document…</p>}
                {verify.data && (
                  <div className="text-sm">
                    <p className={`flex items-center gap-2 font-semibold ${verify.data.status === "complete" ? "text-success" : verify.data.status === "rejected" ? "text-destructive" : "text-accent-foreground"}`}>
                      {verify.data.status === "complete" ? <ShieldCheck className="size-4" /> : verify.data.status === "rejected" ? <XCircle className="size-4" /> : <AlertTriangle className="size-4" />}
                      {verify.data.status === "complete" ? "Looks complete" : verify.data.status === "rejected" ? "Not accepted" : "Needs attention"} · {verify.data.detectedType}
                    </p>
                    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                      {verify.data.extracted.map((x) => <div key={x.field} className="contents"><dt className="text-muted-foreground">{x.field}</dt><dd>{x.value}</dd></div>)}
                    </dl>
                    {verify.data.issues.length > 0 && <ul className="mt-2 list-disc pl-4 text-xs text-destructive">{verify.data.issues.map((i) => <li key={i}>{i}</li>)}</ul>}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl bg-ink p-5 text-primary-foreground">
            <p className="text-xs uppercase tracking-wider opacity-70">Last date 2026-27</p>
            <p className="mt-1 font-display text-3xl font-bold">{s.deadline ? new Date(s.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "See portal"}</p>
            <p className="text-sm text-saffron">{days === null ? "" : days > 0 ? `${days} ${t(lang, "daysLeft")}` : "Closed for 2026-27"}</p>
            <p className="mt-2 text-xs opacity-80">{s.deadlineNote}</p>
            <a href={s.applyUrl} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-primary-foreground px-4 py-2.5 text-sm font-semibold text-ink">Apply on official portal <ExternalLink className="size-4" /></a>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => toggleSaved(s.id)} className="inline-flex items-center gap-1.5 rounded-full bg-saffron px-3 py-1.5 text-sm font-semibold text-saffron-foreground">
                {saved.includes(s.id) ? <BellRing className="size-4" /> : <Bell className="size-4" />} {saved.includes(s.id) ? t(lang, "reminding") : t(lang, "remind")}
              </button>
              <button type="button" disabled={!s.deadline} onClick={() => downloadIcs([s])} className="rounded-full border border-primary-foreground/30 px-3 py-1.5 text-sm">Add to calendar</button>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-xl font-semibold text-ink">AI application plan</h2>
            <p className="mt-1 text-sm text-muted-foreground">Uses your profile and checklist to plan every step before the deadline.</p>
            <button type="button" disabled={plan.isPending}
              onClick={() => plan.mutate({ data: { schemeId: s.id, lang, profile: profileSummary(profile) || "Not provided", haveDocs: have, today: new Date().toISOString().slice(0, 10) } })}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
              {plan.isPending && <Loader2 className="size-4 animate-spin" />} {plan.isPending ? "Planning…" : t(lang, "plan")}
            </button>
            {plan.data && (
              <div className="mt-5">
                <p className="text-sm">{plan.data.overview}</p>
                <ol className="mt-4 space-y-4 border-l-2 border-saffron pl-4">
                  {plan.data.steps.map((st, i) => (
                    <li key={i}>
                      <p className="text-xs font-semibold text-saffron-foreground">{st.when}</p>
                      <p className="font-semibold text-ink">{i + 1}. {st.title.replace(/^\s*\d+[.)]\s*/, "")}</p>
                      <p className="text-sm text-muted-foreground">{st.detail}</p>
                    </li>
                  ))}
                </ol>
                {plan.data.tips.length > 0 && <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-muted-foreground">{plan.data.tips.map((tp) => <li key={tp}>{tp}</li>)}</ul>}
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
