import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Mic, Square, Send, Volume2, VolumeX, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { askAssistant } from "@/lib/ai.functions";
import { useApp, profileSummary } from "@/lib/store";
import { t, speechCode } from "@/lib/i18n";
import { useVoice } from "@/lib/voice";
import ReactMarkdown from "react-markdown";
import type { AssistantInput } from "@/lib/ai-chat";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "Voice assistant — SchemeBridge AI" },
      { name: "description", content: "Ask about government schemes in Kannada, Hindi or English and get answers with official source citations." },
      { property: "og:title", content: "Voice assistant — SchemeBridge AI" },
      { property: "og:description", content: "Multilingual answers with official citations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Assistant,
});

interface Msg { role: "user" | "assistant"; text: string; sources?: { n: number; id: string; name: string; url: string; sourceName: string }[] }

const SUGGEST = {
  en: ["Which schemes support farmers?", "What documents do I need for Ayushman Bharat?", "Which housing schemes are available in Karnataka?", "Which scholarships can students apply for?"],
  hi: ["इंजीनियरिंग में लड़कियों के लिए कौन सी छात्रवृत्ति है?", "SC छात्रवृत्ति के लिए कौन से दस्तावेज़ चाहिए?"],
  kn: ["ಎಸ್‌ಎಸ್‌ಪಿ ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಯಾವ ದಾಖಲೆಗಳು ಬೇಕು?", "ವಿದ್ಯಾಸಿರಿ ಯೋಜನೆ ಏನು?"],
};

function Assistant() {
  const { lang, profile } = useApp();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const voice = useVoice(speechCode[lang]);
  const askFn = useServerFn(askAssistant);
  const ask = useMutation({
    mutationFn: (variables: { data: AssistantInput }) => askFn(variables),
    onSuccess: (r) => {
      setMsgs((m) => [...m, { role: "assistant", text: r.answer, sources: r.sources }]);
      if (autoSpeak) voice.speak(r.answer);
    },
    onError: (e, variables) => {
      toast.error(e.message);
      setText(variables.data.question);
      setMsgs((m) => m.slice(0, -1));
    },
  });

  const send = (q: string) => {
    const question = q.trim();
    if (!question || ask.isPending) return;
    const history = msgs.map((m) => ({ role: m.role, text: m.text }));
    setMsgs((m) => [...m, { role: "user", text: question }]);
    setText("");
    ask.mutate({ data: { question, lang, history, ...(profile ? { profile: profileSummary(profile) } : {}) } });
  };
  const onSubmit = (e: FormEvent) => { e.preventDefault(); send(text); };
  const mic = () => {
    if (voice.listening) return voice.stop();
    voice.hush();
    voice.listen((txt, final) => { setText(txt); if (final) send(txt); });
  };

  return (
    <main className="mx-auto flex max-w-3xl flex-col px-4 py-8" style={{ minHeight: "calc(100vh - 8rem)" }}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold text-ink">SchemeBridge AI Assistant</h1>
          <p className="text-sm text-muted-foreground">Government schemes and recruitment guidance, with official portal citations.{!profile && <> <Link to="/" className="underline">Add your profile</Link> for personal answers.</>}</p>
        </div>
        <button type="button" onClick={() => { setAutoSpeak(!autoSpeak); voice.hush(); }} aria-label={autoSpeak ? "Turn off spoken replies" : "Turn on spoken replies"}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-border">
          {autoSpeak ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
        </button>
      </div>

      <div className="mt-3 flex justify-end"><button disabled={ask.isPending} onClick={()=>{setMsgs([]);voice.hush()}} className="text-sm underline">Clear conversation</button></div>
      <div className="mt-6 flex-1 space-y-4">
        {msgs.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">Try asking:</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {SUGGEST[lang].map((s) => <button key={s} type="button" onClick={() => send(s)} className="rounded-full bg-accent px-3 py-1.5 text-sm text-accent-foreground">{s}</button>)}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "border border-border bg-card"}`}>
              <div className="whitespace-pre-wrap break-words"><ReactMarkdown>{m.text}</ReactMarkdown></div>
              {m.sources && (
                <div className="mt-3 border-t border-border pt-2">
                  <p className="text-xs font-semibold text-muted-foreground">Sources</p>
                  <ul className="mt-1 space-y-1 text-xs">
                    {m.sources.map((s) => (
                      <li key={s.n}>[{s.n}] <Link to="/scheme/$id" params={{ id: s.id }} className="underline">{s.name}</Link> · <a href={s.url} target="_blank" rel="noreferrer" className="text-primary underline">{s.sourceName}</a></li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => voice.speak(m.text)} className="mt-2 inline-flex items-center gap-1 text-xs text-primary"><Volume2 className="size-3" /> Listen</button>
                </div>
              )}
            </div>
          </div>
        ))}
        {ask.isPending && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Searching official sources…</p>}
      </div>

      <form onSubmit={onSubmit} className="sticky bottom-4 mt-6 flex items-center gap-2 rounded-full border border-border bg-card p-1.5 shadow-lg">
        {voice.supported && (
          <button type="button" onClick={mic} aria-label={voice.listening ? t(lang, "listening") : t(lang, "speak")}
            className={`grid size-11 shrink-0 place-items-center rounded-full ${voice.listening ? "animate-pulse bg-destructive text-destructive-foreground" : "bg-saffron text-saffron-foreground"}`}>
            {voice.listening ? <Square className="size-4" /> : <Mic className="size-5" />}
          </button>
        )}
        <input value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} placeholder={voice.listening ? t(lang, "listening") : t(lang, "ask")} aria-label={t(lang, "ask")}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-hidden" />
        <button type="submit" disabled={!text.trim() || ask.isPending} aria-label="Send" className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-40">
          <Send className="size-4" />
        </button>
      </form>
    </main>
  );
}
