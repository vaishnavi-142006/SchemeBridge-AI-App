import type { Scheme } from "./schemes";

export function downloadIcs(schemes: Scheme[]) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const ev = schemes.flatMap((s) => {
    if (!s.deadline) return [];
    const d = s.deadline.replace(/-/g, "");
    return [
      "BEGIN:VEVENT", `UID:${s.id}@schemebridge`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`,
      `SUMMARY:Deadline: ${s.name}`, `DESCRIPTION:Apply at ${s.applyUrl}`, `URL:${s.sourceUrl}`,
      "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", "DESCRIPTION:Scholarship deadline in 7 days", "END:VALARM",
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Scholarship deadline tomorrow", "END:VALARM",
      "END:VEVENT",
    ];
  });
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SchemeBridge//EN", ...ev, "END:VCALENDAR"].join("\r\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url; a.download = "scholarship-deadlines.ics";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
