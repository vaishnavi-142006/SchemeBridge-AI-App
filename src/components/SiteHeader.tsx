import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bot, CalendarClock, CircleUserRound, Home, LifeBuoy, LogIn, LogOut, Mail, Menu, Search } from "lucide-react";
import { toast } from "sonner";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { useApp, type Lang } from "@/lib/store";
import { t } from "@/lib/i18n";

export const CONTACT_EMAIL = "raisingstars1235@gmail.com";

const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "EN" },
  { id: "hi", label: "हिं" },
  { id: "kn", label: "ಕನ್ನ" },
];

export function SiteHeader() {
  const { lang, setLang } = useApp();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const menu = [
    { to: "/", label: "Home", icon: Home },
    { to: "/search", label: "Search schemes", icon: Search },
    { to: "/assistant", label: "AI assistant", icon: Bot },
    { to: "/deadlines", label: t(lang, "navReminders"), icon: CalendarClock },
    { to: "/help", label: "Help center", icon: LifeBuoy },
  ] as const;

  const handleSignOut = async () => {
    try {
      await signOut();
      setOpen(false);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Sign out failed. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-30">
      <div className="bg-ink px-4 py-1.5 text-center text-xs text-primary-foreground">
        Developed by <span className="font-semibold text-saffron">Raising Stars</span> ·{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2">{CONTACT_EMAIL}</a>
      </div>
      <div className="border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button type="button" aria-label="Open menu" className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-card">
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72">
                <SheetHeader><SheetTitle className="font-display text-ink">SchemeBridge AI</SheetTitle></SheetHeader>
                <nav className="mt-2 flex flex-col gap-1 px-2">
                  {menu.map(({ to, label, icon: Icon }) => (
                    <Link key={to} to={to} onClick={() => setOpen(false)} activeOptions={{ exact: true }}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted"
                      activeProps={{ className: "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm bg-primary text-primary-foreground" }}>
                      <Icon className="size-4" /> {label}
                    </Link>
                  ))}
                  {user ? (
                    <button type="button" onClick={handleSignOut} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-muted">
                      <LogOut className="size-4" /> Sign out
                    </button>
                  ) : (
                    <Link to="/auth" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted">
                      <LogIn className="size-4" /> Sign in or create account
                    </Link>
                  )}
                </nav>
                {user && <p className="mx-4 mt-3 truncate rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">{user.email ?? user.phone ?? "Signed-in student"}</p>}
                <div className="mt-auto border-t border-border p-4 text-xs text-muted-foreground">
                  <p>Developed by <span className="font-semibold text-ink">Raising Stars</span></p>
                  <a href={`mailto:${CONTACT_EMAIL}`} className="mt-1 inline-flex items-center gap-1 text-primary underline"><Mail className="size-3" />{CONTACT_EMAIL}</a>
                </div>
              </SheetContent>
            </Sheet>
            <Link to="/" className="flex min-w-0 items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary font-display text-lg font-bold text-saffron">S</span>
              <span className="truncate font-display text-lg font-bold text-ink">SchemeBridge<span className="text-saffron"> AI</span></span>
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div role="group" aria-label="Language" className="flex rounded-full border border-border bg-card p-0.5">
              {LANGS.map((language) => (
                <button key={language.id} type="button" onClick={() => setLang(language.id)} aria-pressed={lang === language.id}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${lang === language.id ? "bg-saffron text-saffron-foreground" : "text-muted-foreground"}`}>
                  {language.label}
                </button>
              ))}
            </div>
            <Link to="/auth" aria-label={user ? "Your student account" : "Sign in"} className="hidden h-9 shrink-0 items-center gap-2 rounded-full border sm:flex border-border bg-card px-2.5 text-xs font-semibold text-ink hover:bg-muted">
              {user ? <CircleUserRound className="size-4" /> : <LogIn className="size-4" />}
              <span className="hidden md:inline">{user ? "My account" : "Sign in"}</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
