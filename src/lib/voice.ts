import { useCallback, useEffect, useRef, useState } from "react";

// Browser speech recognition (Speech-to-Text) and synthesis (Text-to-Speech).
interface Rec {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: (() => void) | null;
  start: () => void; stop: () => void;
}

export function useVoice(lang: string) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const rec = useRef<Rec | null>(null);

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    setSupported(Boolean(w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]));
  }, []);

  const listen = useCallback((onText: (text: string, final: boolean) => void) => {
    const w = window as unknown as Record<string, (new () => Rec) | undefined>;
    const Ctor = w["SpeechRecognition"] ?? w["webkitSpeechRecognition"];
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = lang; r.interimResults = true; r.continuous = false;
    r.onresult = (e) => {
      let text = ""; let final = false;
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        if (!res) continue;
        text += res[0]?.transcript ?? "";
        if (res.isFinal) final = true;
      }
      onText(text, final);
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  }, [lang]);

  const stop = useCallback(() => rec.current?.stop(), []);

  const speak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\[\d+\]/g, ""));
    u.lang = lang;
    const v = window.speechSynthesis.getVoices().find((x) => x.lang === lang || x.lang.startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
    u.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }, [lang]);

  const hush = useCallback(() => { window.speechSynthesis.cancel(); setSpeaking(false); }, []);
  return { supported, listening, speaking, listen, stop, speak, hush };
}
