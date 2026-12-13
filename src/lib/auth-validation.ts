// Accept Indian 10-digit numbers for this India-focused app, or any E.164 number.
export function normalizeMobile(input: string): string | null {
  const compact = input.replace(/[\s()\-]/g, "");
  if (/^\d{10}$/.test(compact)) return `+91${compact}`;
  if (/^91\d{10}$/.test(compact)) return `+${compact}`;
  if (/^\+[1-9]\d{7,14}$/.test(compact)) return compact;
  return null;
}
