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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Learner progress lives in localStorage via src/lib/progress.ts; when signed in (Google), AccountSync merges it with public.learner_progress (best-of merge, mergeProgress) and upserts on change.
- Lesson/book content is static data in src/lib/content.ts; scoring rules are pure functions in progress.ts, tested in src/test/progress.test.ts.
- Speech (Pip voice, mic) and sounds go through src/lib/speech.ts; browser APIs only inside handlers/effects for SSR safety.
- Dark mode = `.dark` class on <html>, set by SiteShell (system default, user override in localStorage "aw-theme").
- Speaking answers pass via soundsLike in speech.ts (contractions expanded, 1-letter slips forgiven on 4+ letter words); late mic results are ignored per question in LessonPlayer. Why: speech engines write "I'm"/"Ria" and kept failing learners. Level answer keys are tested in src/test/levels.test.ts.

- The 21-day challenge is a separate module in src/lib/challenge.ts, with exact approved topics and pure mastery/calendar/reward rules tested in src/test/challenge.test.ts; keep its progress and scoring separate from legacy levels to preserve earned progress.
