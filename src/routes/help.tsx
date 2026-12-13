import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { CONTACT_EMAIL } from "@/components/SiteHeader";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help center — SchemeBridge AI" },
      { name: "description", content: "How to apply for scholarships, fix common NSP and SSP problems, and contact Raising Stars." },
      { property: "og:title", content: "Help center — SchemeBridge AI" },
      { property: "og:description", content: "Answers to common scholarship questions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Help,
});

const FAQ = [
  { q: "How do I start?", a: "Fill your profile on the Home page and tap 'Check my eligibility'. Open any scheme to see documents, the last date and the official Apply button." },
  { q: "What is NSP OTR?", a: "One Time Registration on the National Scholarship Portal. You need an OTR number (made with Aadhaar and face authentication) before applying to NSP schemes, and Karnataka SSP schemes of Social Welfare, Tribal Welfare and Backward Classes also need it." },
  { q: "My scholarship money did not come. Why?", a: "Most often your bank account is not Aadhaar-seeded for DBT. Check your seeding status on the Bharat Aadhaar Seeding Enabler (BASE) through your bank or NPCI, then check your application status on the portal." },
  { q: "Where do I get caste and income certificates in Karnataka?", a: "Apply at Nadakacheri / Atalji Janasnehi Kendra or online on the Nadakacheri portal. Keep the RD number — SSP asks for it." },
  { q: "I have a disability. Anything special?", a: "Register on the UDID portal and give consent to share UDID details before applying on NSP, otherwise the application cannot be submitted." },
  { q: "Are the dates in this app final?", a: "They are the 2026-27 last dates shown on the official portals when we last checked. Portals sometimes extend dates, so always check the official page before the last day." },
  { q: "Can the voice assistant speak Kannada and Hindi?", a: "Yes. Choose ಕನ್ನ or हिं at the top, then tap the mic on the AI assistant page. Voice works best in Google Chrome." },
];

function Help() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold text-ink">Help center</h1>
      <p className="mt-1 text-sm text-muted-foreground">Quick answers for students and parents. Still stuck? Ask the <Link to="/assistant" className="underline">AI assistant</Link> or email us.</p>
      <div className="mt-6 space-y-3">
        {FAQ.map((f) => (
          <details key={f.q} className="group rounded-2xl border border-border bg-card p-4">
            <summary className="cursor-pointer font-semibold text-ink">{f.q}</summary>
            <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
      <div className="mt-8 rounded-2xl bg-ink p-6 text-primary-foreground">
        <p className="font-display text-xl font-bold">Contact Raising Stars</p>
        <p className="mt-1 text-sm opacity-80">Questions, corrections or suggestions — we're happy to help students.</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-saffron px-4 py-2 text-sm font-semibold text-saffron-foreground"><Mail className="size-4" /> {CONTACT_EMAIL}</a>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">Official helplines: NSP — helpdesk@nsp.gov.in · Karnataka SSP — see ssp.karnataka.gov.in Contact us.</p>
    </main>
  );
}
