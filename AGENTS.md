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
- Character backgrounds use the portrait scrim with no global vignette, fading to clear on the character side. Why: readable text without dimming faces.
- ActionButton arrows scale to one label em with the standard stroke; the contract grid reserves matching one-em sides and caps its width to its container. Why: large actions need proportionate arrows without losing centered labels or equal edge spacing.
- Preload the pen recording on the plan before signing; start at its audible beginning and cue on pointer contact. Why: drawing and automatic signing need immediate sound without a quiet lead-in.
- Keep Call choices and its action in one `talk-actions` group, shifted together only in desktop slide mode; center the contract button label independently of its arrow. Why: consistent requested positioning for every client without moving the Call heading.
- Keyboard navigation lives in `useGameKeyboard.ts`: arrows focus enabled visible controls and select marked player cards, Enter keeps native activation, and keyboard-led scene changes focus the first scene action. Why: visibly changing players without bypassing scene requirements or browser user gestures.
- Keep the player picker keyed by step only; other scene keys may include the character. Why: choosing another player must preserve focus and not replay the picker entrance.
- ArrowDown from a player card focuses the enabled Start button, not introductory contact links; horizontal arrows select players. Why: confirm a choice without traversing and selecting every remaining card.
- Scenario content (characters, packages, budgets, services, example goals) lives only in `src/lib/game/scenarios.ts`; scenes read it and never hard-code per-character copy. Why: the four presentations are the source of truth.
- Images are asset pointers in `src/assets`, resolved through `src/lib/game/assets.ts`. Why: one typed lookup, no binaries in the repo.
- The mission order is the `steps` array in `src/components/game/Game.tsx`; scenes are in `scenes.tsx`, shared pieces in `ui.tsx`.
- Colors and motion are tokens/utilities in `src/styles.css`; components use semantic classes only.
- The five stages (Call, Plan, Build, Launch, Grow) are `howItWorks` in `scenarios.ts`; `stageOf` in `Game.tsx` maps each step to one, and scenes label themselves with `StageKicker`. Why: the player is always the client and must see where they are.
- On desktop the game is a 16:10 slide: `slide-frame` in `src/styles.css` sizes it and scales the root font with it; `Scene` in `ui.tsx` scales a scene down to fit so nothing scrolls (phones scroll instead); observer-driven fitting is batched in animation frames; scene pictures (`Backdrop`) are `fixed` and bleed past the slide; the five-steps HUD overlays the picture with no logo. Why: presentation format without scrolling or resize-observer feedback loops.
- A team member's optional `motion` clip (in `scenarios.ts`) is mounted on their Build card only while ticked, so it plays once and rests on its last frame. Why: the user wants one play per tick, replay only after untick and tick again.
- Buttons carry no `backdrop-blur`, `filter` or `transition-all`; they use a near-opaque fill and `transition-colors`. Why: over the moving scene picture those repaint every frame and the hand pointer flickers.
- Content that appears on a tick (a manager answer, a team member's details) always keeps its space and only fades in. Why: a size change makes `Scene` rescale the whole slide, which looks like a jerk.

- Results use the shared `CountUp` in `ui.tsx`, starting only after Six months later; final values stay in scenarios and reduced-motion skips the animation. Why: consistent gradual growth across all four clients.
- Walking interlude posters must be extracted from the corresponding encoded clip’s first frame, not the generation reference. Why: the reference may use a different crop, causing a visible jump on playback.
- The title drone intro explicitly starts muted after hydration; Replay intro seeks the same video to zero and calls play synchronously in the click handler, without a backdrop entrance effect. Why: playback must begin when the game is ready and retain the browser's user gesture for replay.
- Crew selection plays one role-specific cue per tick; all cues obey the shared sound toggle and stop on untick or scene exit. Ekaterina uses the uploaded audio muxed into the colour-aligned video, whose muted prop follows Game sound. Why: preserve her original sound without separate-loading delay.
- The manager loop is trimmed to active motion with a short end-to-start blend, and has no backdrop entrance blur. Why: avoid long resting sections on every repeat.
- Encode all served video as H.264 yuv420p with faststart, never yuv444p. Why: the drone's 4:4:4 encode failed on browsers that only decode 4:2:0.
- The uploaded title sequence is slightly shortened and blends into the original warm Belval still inside the encoded clip; ended adds gentle blur and replay clears it. Why: the owner wants the familiar title picture back with a natural transition and fading soundtrack.
- The title soundtrack has a gradual encoded fade beginning about twenty seconds before the end, reaching near-silence before playback ends; do not alter its video stream for audio-only edits. Why: imperceptible music disappearance with the same warm ending.
- Player confirmation changes colours in-place for a short fixed interval, with no portrait transform, and cancels its timer on unmount. Why: clear Start feedback without a visual jerk or a delayed navigation after Back.
- Keep the Game sound state synchronized with the shared sound engine; all interface, crew, pen and count-up cues use that engine. Why: the global mute must apply across every flow.

- Title music is embedded in its uploaded video and follows Game sound; `setSoundScene` enables sparse quiet synthesized bird chirps only off-title, with timers cancelled on mute/title/unmount. Pen strokes keep their decoded recording. Why: peaceful non-title scenes without competing music or sound leaking across scenes.
