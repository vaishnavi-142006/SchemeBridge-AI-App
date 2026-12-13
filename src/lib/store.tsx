import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { documentsFromRows, profileFromRow, profileToRow } from "./account-data";
import { useAuth } from "./auth";
import type { Profile } from "./schemes";

export type Lang = "en" | "hi" | "kn";

interface State {
  lang: Lang;
  profile: Profile | null;
  saved: string[];
  docs: Record<string, string[]>;
}
const initial: State = { lang: "en", profile: null, saved: [], docs: {} };
const KEY = "schemebridge.v1";

interface Ctx extends State {
  ready: boolean;
  setLang: (l: Lang) => void;
  setProfile: (p: Profile) => void;
  toggleSaved: (id: string) => void;
  toggleDoc: (schemeId: string, doc: string) => void;
}
const C = createContext<Ctx | null>(null);

function loadLocal(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const saved = JSON.parse(raw) as Partial<State>;
    return {
      lang: saved.lang === "hi" || saved.lang === "kn" ? saved.lang : "en",
      profile: saved.profile && typeof saved.profile === "object" ? saved.profile : null,
      saved: Array.isArray(saved.saved) ? saved.saved.filter((id): id is string => typeof id === "string") : [],
      docs: saved.docs && typeof saved.docs === "object" ? saved.docs : {},
    };
  } catch {
    return initial;
  }
}

function reportSaveError(error: { message: string } | null) {
  if (error) toast.error(`Your change is saved on this device, but not yet in your account: ${error.message}`);
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const { user, ready: authReady } = useAuth();
  const [s, setS] = useState<State>(initial);
  const [localReady, setLocalReady] = useState(false);
  const [accountReady, setAccountReady] = useState(false);
  const previousUser = useRef<string | null>(null);

  useEffect(() => {
    setS(loadLocal());
    setLocalReady(true);
  }, []);

  useEffect(() => {
    if (!localReady || !authReady) return;
    let active = true;

    if (!user) {
      if (previousUser.current) {
        setS((current) => ({ ...initial, lang: current.lang }));
        previousUser.current = null;
      }
      setAccountReady(true);
      return;
    }

    const userId = user.id;
    previousUser.current = userId;
    setAccountReady(false);
    const local = loadLocal();

    const syncAccount = async () => {
      try {
        if (local.profile) {
          const { error } = await supabase.from("profiles").upsert(profileToRow(userId, local.profile));
          if (error) throw error;
        }
        if (local.saved.length) {
          const { error } = await supabase.from("saved_schemes").upsert(
            local.saved.map((scheme_id) => ({ user_id: userId, scheme_id })),
            { onConflict: "user_id,scheme_id", ignoreDuplicates: true },
          );
          if (error) throw error;
        }
        const documentRows = Object.entries(local.docs).flatMap(([scheme_id, documents]) =>
          documents.map((document_name) => ({ user_id: userId, scheme_id, document_name })),
        );
        if (documentRows.length) {
          const { error } = await supabase.from("scheme_documents").upsert(documentRows, {
            onConflict: "user_id,scheme_id,document_name",
            ignoreDuplicates: true,
          });
          if (error) throw error;
        }

        const [profileResult, savedResult, documentsResult] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
          supabase.from("saved_schemes").select("scheme_id").eq("user_id", userId),
          supabase.from("scheme_documents").select("scheme_id, document_name").eq("user_id", userId),
        ]);
        if (profileResult.error) throw profileResult.error;
        if (savedResult.error) throw savedResult.error;
        if (documentsResult.error) throw documentsResult.error;
        if (!active) return;
        setS({
          lang: local.lang,
          profile: profileResult.data ? profileFromRow(profileResult.data) : null,
          saved: savedResult.data.map((row) => row.scheme_id),
          docs: documentsFromRows(documentsResult.data),
        });
      } catch (cause) {
        if (!active) return;
        setS(local);
        toast.error(cause instanceof Error ? `Account data could not be loaded: ${cause.message}` : "Account data could not be loaded.");
      } finally {
        if (active) setAccountReady(true);
      }
    };
    void syncAccount();
    return () => { active = false; };
  }, [authReady, localReady, user]);

  const ready = localReady && authReady && accountReady;
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      // Account syncing still works when browser storage is disabled.
    }
  }, [ready, s]);

  const value: Ctx = {
    ...s,
    ready,
    setLang: (lang) => setS((current) => ({ ...current, lang })),
    setProfile: (profile) => {
      setS((current) => ({ ...current, profile }));
      if (user) void supabase.from("profiles").upsert(profileToRow(user.id, profile)).then(({ error }) => reportSaveError(error));
    },
    toggleSaved: (id) => {
      const removing = s.saved.includes(id);
      setS((current) => ({
        ...current,
        saved: removing ? current.saved.filter((savedId) => savedId !== id) : [...current.saved, id],
      }));
      if (!user) return;
      if (removing) {
        void supabase.from("saved_schemes").delete().eq("user_id", user.id).eq("scheme_id", id).then(({ error }) => reportSaveError(error));
      } else {
        void supabase.from("saved_schemes").insert({ user_id: user.id, scheme_id: id }).then(({ error }) => reportSaveError(error));
      }
    },
    toggleDoc: (schemeId, doc) => {
      const removing = (s.docs[schemeId] ?? []).includes(doc);
      setS((current) => {
        const existing = current.docs[schemeId] ?? [];
        return {
          ...current,
          docs: {
            ...current.docs,
            [schemeId]: removing ? existing.filter((item) => item !== doc) : [...existing, doc],
          },
        };
      });
      if (!user) return;
      if (removing) {
        void supabase.from("scheme_documents").delete().eq("user_id", user.id).eq("scheme_id", schemeId).eq("document_name", doc).then(({ error }) => reportSaveError(error));
      } else {
        void supabase.from("scheme_documents").insert({ user_id: user.id, scheme_id: schemeId, document_name: doc }).then(({ error }) => reportSaveError(error));
      }
    },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useApp(): Ctx {
  const value = useContext(C);
  if (!value) throw new Error("useApp outside provider");
  return value;
}

export function profileSummary(profile: Profile | null): string {
  if (!profile) return "";
  return `${profile.age}-year-old ${profile.gender}, ${profile.state}, category ${profile.category}, family income ₹${profile.annualIncome}, studying ${profile.level}, marks ${profile.marksPercent}%${profile.disability ? ", has disability" : ""}${profile.minority ? ", minority community" : ""}`;
}
