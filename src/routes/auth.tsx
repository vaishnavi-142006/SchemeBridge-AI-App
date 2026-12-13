import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { CircleUserRound, Mail, Smartphone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/lib/auth";
import { normalizeMobile } from "@/lib/auth-validation";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in or create your student account — SchemeBridge AI" },
      { name: "description", content: "Sign in with Google, email and password, or a mobile SMS code to save your scholarship profile and application progress." },
      { property: "og:title", content: "Student sign-in — SchemeBridge AI" },
      { property: "og:description", content: "Keep your scholarship matches, reminders and document checklist in your own student account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type EmailMode = "sign-in" | "sign-up" | "forgot";
type Busy = "google" | "email" | "phone" | "verify" | null;

function AuthPage() {
  const { user, ready, signOut } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<EmailMode>("sign-in");
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("+91");
  const [normalizedPhone, setNormalizedPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  const changeMode = (next: EmailMode) => {
    setMode(next);
    setError("");
    setNotice("");
  };

  const googleSignIn = async () => {
    setBusy("google");
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
      if (result.error) throw result.error;
      if (result.redirected) return;
      await navigate({ to: "/" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Google sign-in could not be completed.");
      setBusy(null);
    }
  };

  const submitEmail = async (event: FormEvent) => {
    event.preventDefault();
    setBusy("email");
    setError("");
    setNotice("");
    try {
      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setNotice("Check your email for a secure password-reset link.");
        return;
      }
      if (mode === "sign-up") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/auth`,
          },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setNotice("Your account was created. Check your email and open the confirmation link to sign in.");
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInError) throw signInError;
      }
      await navigate({ to: "/" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Email sign-in could not be completed.");
    } finally {
      setBusy(null);
    }
  };

  const requestCode = async () => {
    const normalized = normalizeMobile(phone);
    if (!normalized) {
      setError("Enter a valid 10-digit Indian mobile number or an international number with country code.");
      return;
    }
    setBusy("phone");
    setError("");
    setNotice("");
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({ phone: normalized });
      if (otpError) throw otpError;
      setNormalizedPhone(normalized);
      setOtpSent(true);
      setOtp("");
      setNotice(`We sent a 6-digit code to ${normalized}.`);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      setError(
        /unsupported phone provider|phone (signups|logins) are disabled/i.test(message)
          ? "Mobile sign-in is not switched on yet. Please use Google or your email for now."
          : message || "The SMS code could not be sent.",
      );
    } finally {
      setBusy(null);
    }
  };

  const verifyCode = async (event: FormEvent) => {
    event.preventDefault();
    setBusy("verify");
    setError("");
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({ phone: normalizedPhone, token: otp, type: "sms" });
      if (verifyError) throw verifyError;
      await navigate({ to: "/" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The SMS code could not be verified.");
    } finally {
      setBusy(null);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Sign out failed. Please try again.");
    }
  };

  if (ready && user) {
    return (
      <main className="grain mx-auto flex min-h-[65vh] max-w-6xl items-center justify-center px-4 py-14">
        <section className="w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center shadow-lg">
          <CircleUserRound className="mx-auto size-12 text-saffron" />
          <h1 className="mt-4 text-3xl font-bold text-ink">You're signed in</h1>
          <p className="mt-2 break-words text-sm text-muted-foreground">{user.email ?? user.phone ?? "Your student account"}</p>
          <p className="mt-4 text-sm text-muted-foreground">Your profile, reminders and document checklist are linked to this account.</p>
          <div className="mt-6 grid gap-3">
            <Button asChild className="rounded-full"><Link to="/">Continue to my scholarships</Link></Button>
            <Button type="button" variant="outline" className="rounded-full" onClick={handleSignOut}>Sign out</Button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="grain border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_440px] lg:items-center lg:py-20">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">Your scholarship workspace</p>
          <h1 className="mt-4 max-w-xl text-4xl font-bold leading-tight text-ink sm:text-5xl">Save your progress. Return on any device.</h1>
          <p className="mt-5 max-w-lg text-muted-foreground">Create a private student account to keep your eligibility profile, deadline reminders and document checklist together.</p>
          <ul className="mt-7 space-y-3 text-sm text-ink">
            <li>• Browse scholarships without an account</li>
            <li>• Move your existing on-device progress into your account</li>
            <li>• Only you can access your saved student information</li>
          </ul>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6 shadow-lg" aria-label="Student sign in">
          <h2 className="text-2xl font-semibold text-ink">{mode === "sign-up" ? "Create your account" : mode === "forgot" ? "Reset your password" : "Welcome back"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose Google, your email, or your mobile number.</p>

          <div className="mt-6"><GoogleSignInButton onClick={googleSignIn} disabled={busy !== null} /></div>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>

          <Tabs defaultValue="email" onValueChange={() => changeMode("sign-in")}>
            <TabsList className="grid h-11 w-full grid-cols-2 rounded-full">
              <TabsTrigger value="email" className="rounded-full"><Mail className="mr-1.5 size-4" />Email</TabsTrigger>
              <TabsTrigger value="mobile" className="rounded-full"><Smartphone className="mr-1.5 size-4" />Mobile</TabsTrigger>
            </TabsList>
            <TabsContent value="email" className="mt-5">
              <form onSubmit={submitEmail} className="space-y-4">
                {mode === "sign-up" && <div className="space-y-2"><Label htmlFor="full-name">Full name</Label><Input id="full-name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={100} /></div>}
                <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
                {mode !== "forgot" && <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete={mode === "sign-up" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} /></div>}
                <Button type="submit" className="w-full rounded-full bg-saffron text-saffron-foreground hover:bg-saffron/90" disabled={busy !== null}>
                  {busy === "email" ? "Please wait…" : mode === "sign-up" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in with email"}
                </Button>
              </form>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                {mode === "sign-in" && <><button type="button" className="text-primary underline" onClick={() => changeMode("forgot")}>Forgot password?</button><button type="button" className="text-primary underline" onClick={() => changeMode("sign-up")}>New student? Create account</button></>}
                {mode === "sign-up" && <button type="button" className="text-primary underline" onClick={() => changeMode("sign-in")}>Already have an account? Sign in</button>}
                {mode === "forgot" && <button type="button" className="text-primary underline" onClick={() => changeMode("sign-in")}>Back to sign in</button>}
              </div>
            </TabsContent>
            <TabsContent value="mobile" className="mt-5">
              {!otpSent ? (
                <div className="space-y-4">
                  <div className="space-y-2"><Label htmlFor="mobile">Mobile number</Label><Input id="mobile" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" /><p className="text-xs text-muted-foreground">We'll text a one-time code. No password is needed.</p></div>
                  <Button type="button" className="w-full rounded-full bg-saffron text-saffron-foreground hover:bg-saffron/90" onClick={requestCode} disabled={busy !== null}>{busy === "phone" ? "Sending code…" : "Send SMS code"}</Button>
                </div>
              ) : (
                <form onSubmit={verifyCode} className="space-y-4">
                  <Label htmlFor="sms-code">6-digit SMS code</Label>
                  <InputOTP id="sms-code" autoFocus autoComplete="one-time-code" maxLength={6} pattern={REGEXP_ONLY_DIGITS} value={otp} onChange={setOtp} containerClassName="justify-center">
                    <InputOTPGroup>{Array.from({ length: 6 }, (_, index) => <InputOTPSlot key={index} index={index} className="size-10" />)}</InputOTPGroup>
                  </InputOTP>
                  <Button type="submit" className="w-full rounded-full bg-saffron text-saffron-foreground hover:bg-saffron/90" disabled={busy !== null || otp.length !== 6}>{busy === "verify" ? "Verifying…" : "Verify and sign in"}</Button>
                  <div className="flex justify-between text-xs"><button type="button" className="text-primary underline" onClick={() => { setOtpSent(false); setOtp(""); setNotice(""); }}>Change number</button><button type="button" className="text-primary underline" onClick={requestCode} disabled={busy !== null}>Resend code</button></div>
                </form>
              )}
            </TabsContent>
          </Tabs>
          {notice && <p role="status" className="mt-5 rounded-xl bg-accent p-3 text-sm text-accent-foreground">{notice}</p>}
          {error && <p role="alert" className="mt-5 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        </section>
      </div>
    </main>
  );
}
