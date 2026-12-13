import type { Lang } from "./store";

const dict = {
  navMatch: { en: "Find schemes", hi: "योजनाएँ खोजें", kn: "ಯೋಜನೆ ಹುಡುಕಿ" },
  navAssistant: { en: "Voice assistant", hi: "वॉइस सहायक", kn: "ಧ್ವನಿ ಸಹಾಯಕ" },
  navReminders: { en: "My deadlines", hi: "मेरी समय-सीमा", kn: "ನನ್ನ ಗಡುವುಗಳು" },
  heroTitle: { en: "Discover government benefits in your language.", hi: "अपनी भाषा में सरकारी योजनाएँ खोजें।", kn: "ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ." },
  heroSub: {
    en: "Tell us about yourself once. SchemeBridge checks your eligibility, lists the documents you need, verifies them, and plans your application.",
    hi: "एक बार अपने बारे में बताइए। SchemeBridge पात्रता जाँचता है, ज़रूरी दस्तावेज़ बताता है, उन्हें सत्यापित करता है और आवेदन की योजना बनाता है।",
    kn: "ಒಮ್ಮೆ ನಿಮ್ಮ ಬಗ್ಗೆ ತಿಳಿಸಿ. SchemeBridge ಅರ್ಹತೆ ಪರಿಶೀಲಿಸುತ್ತದೆ, ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ತಿಳಿಸುತ್ತದೆ, ಪರಿಶೀಲಿಸುತ್ತದೆ ಮತ್ತು ಅರ್ಜಿ ಯೋಜನೆ ರೂಪಿಸುತ್ತದೆ.",
  },
  yourProfile: { en: "Your profile", hi: "आपकी प्रोफ़ाइल", kn: "ನಿಮ್ಮ ವಿವರ" },
  check: { en: "Check my eligibility", hi: "मेरी पात्रता जाँचें", kn: "ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ" },
  eligible: { en: "Potential match", hi: "संभावित मेल", kn: "ಸಂಭಾವ್ಯ ಹೊಂದಾಣಿಕೆ" },
  partial: { en: "Partly matches", hi: "आंशिक मेल", kn: "ಭಾಗಶಃ ಹೊಂದಿಕೆ" },
  matches: { en: "Your matches", hi: "आपके लिए योजनाएँ", kn: "ನಿಮಗೆ ಹೊಂದುವ ಯೋಜನೆಗಳು" },
  daysLeft: { en: "days left", hi: "दिन बाकी", kn: "ದಿನ ಬಾಕಿ" },
  remind: { en: "Remind me", hi: "याद दिलाएँ", kn: "ನೆನಪಿಸಿ" },
  reminding: { en: "Reminder on", hi: "रिमाइंडर चालू", kn: "ಜ್ಞಾಪನೆ ಆನ್" },
  docs: { en: "Document checklist", hi: "दस्तावेज़ सूची", kn: "ದಾಖಲೆ ಪಟ್ಟಿ" },
  verify: { en: "Verify a document", hi: "दस्तावेज़ सत्यापित करें", kn: "ದಾಖಲೆ ಪರಿಶೀಲಿಸಿ" },
  plan: { en: "Prepare my application plan", hi: "मेरी आवेदन योजना बनाएँ", kn: "ನನ್ನ ಅರ್ಜಿ ಯೋಜನೆ ತಯಾರಿಸಿ" },
  ask: { en: "Ask about any scheme…", hi: "किसी भी योजना के बारे में पूछें…", kn: "ಯಾವುದೇ ಯೋಜನೆಯ ಬಗ್ಗೆ ಕೇಳಿ…" },
  speak: { en: "Tap to speak", hi: "बोलने के लिए टैप करें", kn: "ಮಾತನಾಡಲು ಒತ್ತಿ" },
  listening: { en: "Listening…", hi: "सुन रहा है…", kn: "ಕೇಳುತ್ತಿದೆ…" },
} satisfies Record<string, Record<Lang, string>>;

export type TKey = keyof typeof dict;
export const t = (lang: Lang, k: TKey) => dict[k][lang];
export const speechCode: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN" };
