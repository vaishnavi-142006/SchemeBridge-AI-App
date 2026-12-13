import { createFileRoute } from "@tanstack/react-router";
import { assistantInputSchema, isAssistantOriginAllowed } from "@/lib/ai-chat";

export const Route = createFileRoute("/api/public/assistant")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isAssistantOriginAllowed(request)) return Response.json({ error: "Open the coded assistant on this website to ask a question." }, { status: 403 });
        if (!request.headers.get("content-type")?.includes("application/json")) return Response.json({ error: "Send a JSON question." }, { status: 415 });
        const raw = await request.text();
        if (raw.length > 250000) return Response.json({ error: "This conversation is too long. Please start a new conversation." }, { status: 413 });
        let input: unknown;
        try { input = JSON.parse(raw); } catch { return Response.json({ error: "Invalid question." }, { status: 400 }); }
        const parsed = assistantInputSchema.safeParse(input);
        if (!parsed.success) return Response.json({ error: "Check your question length (up to 2,000 characters) and conversation size." }, { status: 400 });
        try {
          const { answerAssistant } = await import("@/lib/ai.server");
          const result = await answerAssistant(parsed.data);
          return Response.json(result, { headers: { "Cache-Control": "no-store" } });
        } catch (error) {
          return Response.json({ error: error instanceof Error ? error.message : "The assistant could not respond. Please try again." }, { status: 503, headers: { "Cache-Control": "no-store" } });
        }
      },
    },
  },
});