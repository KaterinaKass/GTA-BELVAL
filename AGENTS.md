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

## Game structure
- Scenario content (characters, packages, budgets, services, example goals) lives only in `src/lib/game/scenarios.ts`; scenes read it and never hard-code per-character copy. Why: the four presentations are the source of truth.
- Images are asset pointers in `src/assets`, resolved through `src/lib/game/assets.ts`. Why: one typed lookup, no binaries in the repo.
- The mission order is the `steps` array in `src/components/game/Game.tsx`; scenes are in `scenes.tsx`, shared pieces in `ui.tsx`.
- Colors and motion are tokens/utilities in `src/styles.css`; components use semantic classes only.
- The five stages (Call, Plan, Build, Launch, Grow) are `howItWorks` in `scenarios.ts`; `stageOf` in `Game.tsx` maps each step to one, and scenes label themselves with `StageKicker`. Why: the player is always the client and must see where they are.
- On desktop the game is a 16:10 slide: `slide-frame` in `src/styles.css` sizes it and scales the root font with it; `Scene` in `ui.tsx` scales a scene down to fit so nothing scrolls (phones scroll instead); scene pictures (`Backdrop`) are `fixed` and bleed past the slide; the five-steps HUD overlays the picture with no logo. Why: the user wants presentation format, no scrolling, no separate black bar.
- A team member's optional `motion` clip (in `scenarios.ts`) is mounted on their Build card only while ticked, so it plays once and rests on its last frame. Why: the user wants one play per tick, replay only after untick and tick again.
- Buttons carry no `backdrop-blur`, `filter` or `transition-all`; they use a near-opaque fill and `transition-colors`. Why: over the moving scene picture those repaint every frame and the hand pointer flickers.
- Content that appears on a tick (a manager answer, a team member's details) always keeps its space and only fades in. Why: a size change makes `Scene` rescale the whole slide, which looks like a jerk.

- Results use the shared `CountUp` in `ui.tsx`, starting only after Six months later; final values stay in scenarios and reduced-motion skips the animation. Why: consistent gradual growth across all four clients.
- Walking interlude posters must be extracted from the corresponding encoded clip’s first frame, not the generation reference. Why: the reference may use a different crop, causing a visible jump on playback.
