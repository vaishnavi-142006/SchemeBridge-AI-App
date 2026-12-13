import { createFileRoute, Link } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset your student account password — SchemeBridge AI" },
      { name: "description", content: "Choose a new password for your SchemeBridge AI student account using your secure email recovery link." },
      { property: "og:title", content: "Reset your password — SchemeBridge AI" },
      { property: "og:description", content: "Securely choose a new password for your student account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

type Status = "checking" | "ready" | "invalid" | "done";

function ResetPasswordPage() {
  const [status, setStatus] = useState<Status>("checking");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const checkRecovery = async () => {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const isRecovery = hash.get("type") === "recovery";
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          if (active) setStatus("invalid");
          return;
        }
      }
      const { data } = await supabase.auth.getSession();
      if (active) setStatus(data.session && (isRecovery || Boolean(code)) ? "ready" : "invalid");
    };
    void checkRecovery();
    return () => { active = false; };
  }, []);

  const updatePassword = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Use at least 6 characters for your new password.");
      return;
    }
    if (password !== confirmation) {
      setError("The two passwords do not match.");
      return;
    }
    setSaving(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setStatus("done");
  };

  return (
    <main className="grain mx-auto flex min-h-[65vh] max-w-6xl items-center justify-center px-4 py-14">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-lg">
        <KeyRound className="size-10 text-saffron" />
        <h1 className="mt-4 text-3xl font-bold text-ink">Choose a new password</h1>
        {status === "checking" && <p className="mt-4 text-sm text-muted-foreground">Checking your secure reset link…</p>}
        {status === "invalid" && <><p role="alert" className="mt-4 text-sm text-muted-foreground">This reset link is invalid, expired, or has already been used. Request a new link to continue.</p><Button asChild className="mt-6 rounded-full"><Link to="/auth">Request another reset link</Link></Button></>}
        {status === "done" && <><p role="status" className="mt-4 rounded-xl bg-accent p-3 text-sm text-accent-foreground">Your password has been updated. You can now continue to your scholarships.</p><Button asChild className="mt-6 rounded-full"><Link to="/">Continue</Link></Button></>}
        {status === "ready" && (
          <form onSubmit={updatePassword} className="mt-6 space-y-4">
            <div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} /></div>
            <div className="space-y-2"><Label htmlFor="confirm-password">Confirm new password</Label><Input id="confirm-password" type="password" autoComplete="new-password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} required minLength={6} /></div>
            {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full rounded-full bg-saffron text-saffron-foreground hover:bg-saffron/90" disabled={saving}>{saving ? "Updating…" : "Update password"}</Button>
          </form>
        )}
      </section>
    </main>
  );
}
