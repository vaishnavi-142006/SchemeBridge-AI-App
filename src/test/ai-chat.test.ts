import { describe, expect, it } from "vitest";
import { assistantInputSchema, isAssistantOriginAllowed } from "@/lib/ai-chat";

describe("Assistant requests", () => {
  it("preserves every earlier turn, including beyond six messages", () => {
    const history = Array.from({ length: 14 }, (_, i) => ({ role: i % 2 ? "assistant" as const : "user" as const, text: `Turn ${i}` }));
    expect(assistantInputSchema.parse({ question: "What documents?", lang: "en", history }).history).toEqual(history);
  });
  it("rejects cross-origin callers", () => {
    expect(isAssistantOriginAllowed(new Request("https://scholar-sathi-bridge.lovable.app/api/public/assistant", { headers: { origin: "https://other.example" } }))).toBe(false);
    expect(isAssistantOriginAllowed(new Request("https://scholar-sathi-bridge.lovable.app/api/public/assistant", { headers: { origin: "https://scholar-sathi-bridge.lovable.app" } }))).toBe(true);
    expect(isAssistantOriginAllowed(new Request("https://scholar-sathi-bridge.lovable.app/api/public/assistant"))).toBe(false);
  });
  it("rejects empty questions before inference", () => {
    expect(assistantInputSchema.safeParse({ question: "  ", lang: "en", history: [] }).success).toBe(false);
  });
});