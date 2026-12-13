import { z } from "zod";

export const assistantInputSchema = z.object({
  question: z.string().trim().min(1).max(2000),
  lang: z.enum(["en", "hi", "kn"]),
  profile: z.string().max(1500).optional(),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(20000) })).max(200),
});

export type AssistantInput = z.infer<typeof assistantInputSchema>;

// The coded interface is hosted beside its AI handler; never allow other sites
// to spend workspace AI credits through this endpoint.
export function isAssistantOriginAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}