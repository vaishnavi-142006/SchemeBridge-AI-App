<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Scheme catalog lives in src/lib/schemes.ts and is the single corpus for matching and cited AI answers; why: answers must cite official sources only.
- Eligibility logic is pure code in src/lib/eligibility.ts with tests in src/test/eligibility.test.ts; why: eligibility must be deterministic, not AI-guessed.
- AI calls go through runModel in src/lib/ai.server.ts (openai/gpt-6-astra, streamed); why: one place for gateway error handling.
- Student profile, reminders and document checklist use browser storage for guests and account-scoped Lovable Cloud tables for signed-in students, synchronized in src/lib/store.tsx; why: preserve progress across devices without requiring sign-in.
- Voice uses the browser's built-in speech recognition and synthesis (src/lib/voice.ts); why: free, supports en-IN, hi-IN, kn-IN.
- Both assistant interfaces share validated scholarship-only answering through src/lib/ai-chat.ts and answerAssistant; why: full conversation context and official citations must remain consistent.
- Host the plain HTML/CSS/JavaScript interface in public/coded and use only the same-origin /api/public/assistant handler with no client credentials; why: downloads cannot safely contain an AI key or call a cross-origin billing proxy.
