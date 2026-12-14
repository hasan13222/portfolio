# Add effects and animation: glowing portrait, clay cursor, pen-written title, scroll reveals, 3D skill chips

> **Outcome (2026-12-14).** Built, then changed at the owner's request: the native hand pointer replaces the cursor's raised rim over buttons, links and skill chips; a sliding pill now marks the active nav link; a typewriter cycling "Software Engineer", "Full Stack Developer" and "Node.js Developer" replaces the pen-written title; and soft teal waves flowing out from behind the portrait replace the pulsing glow. The Motion section of `.impeccable/design-full.md` describes what shipped.

## Context
You asked for five effects:
1. The portrait always glows.
2. A custom pointer that matches the Sage clay and leaves an effect as it moves.
3. The job title (`summary.subtitle`, e.g. "Full Stack Developer") is written on as if by a pen.
4. Projects, Education/Experience and Skills animate in as they enter the viewport.
5. Skill chips show a pointer cursor and a 3D "coming out of the surface" hover.

The site already has a motion system (DESIGN.md → Motion; `.impeccable/design-full.md` → Motion): hero mould, pointer light, click dimples, breathing portrait, dialog lift. Three of its rules conflict with this request, so they change as part of this work (Step 8):
- "Don't add other entrance or scroll-reveal animations" → replaced by the scroll-reveal rules below.
- "Text never moves or fades in" → still true everywhere except the subtitle's pen stroke and revealed sections.
- "Clay light only, never teal" for the portrait glow → the glow becomes a pulsing teal aura (decision A).
- "Once per load" for the hero → the pen title loops forever (decision C).

Constraints that apply to every step:
- No motion library: CSS keyframes and transitions, plus small client components. That matches the current approach.
- Every effect has a `prefers-reduced-motion` path, and every pointer effect is limited to `LIGHT_QUERY` (fine pointer, hover, no reduced motion) from `src/lib/pointer.js`.
- Animate only `transform`, `opacity` and `clip-path` in loops and on scroll. Shadows animate only in one-off entrances, as the hero mould already does.
- Server components stay server components. Interactivity goes in small client leaves, mounted from `Providers.jsx` like `PointerLight`, `GlowPause` and `ClayDimples`.
- Tests go in `__tests__/` (mirroring `src/`), coverage stays at or above the threshold, and `npm test` + `npm run lint` pass after every step.

## Decisions (settled)
- **A. Glow:** a teal glow that pulses forever: it swells and fades, rests for under a second (about 0.8s), then pulses again.
- **B. Plain skill chips** (skills no project uses): they lift out of the surface on hover like linked chips, but keep the default cursor because clicking them does nothing. The clay cursor (Step 6) also needs a clear moving effect as the pointer travels.
- **C. Pen title:** no underline swash. The pen writes the whole subtitle ("Full Stack Developer") and the animation loops forever: write, hold, lift the pen, clear, write again.
- **D. Cursor in the open project dialog:** the cursor elements move into the open `<dialog>` while it is open (the dialog renders in the browser's top layer, above any `z-index`), and move back when it closes.

---

## Step 1 — Shared foundations
- `jest.setup.js`: add a controllable `IntersectionObserver` stub (record the instances; tests call `trigger(entries)`). jsdom has none, and Steps 2 and 4 both need it.
- `src/lib/pointer.js`: add `isInteractive(el)`, which uses `closest()` to find `a, button, summary, label, [role=button], .clay-press` and skips text inputs. Steps 5 and 6 both use it.
- Generalise `GlowPause` into a loop pauser: it pauses every `[data-loop]` element (the portrait glow and the pen title) while it is off screen or the tab is hidden, by setting `data-loop-paused`, which CSS maps to `animation-play-state: paused` on the element and its pseudo-elements and children. Rename `data-glow` to `data-loop` and update `GlowPause.test.jsx`.
- `src/app/layout.js`: add a tiny inline `<script>` in `<head>` that, before first paint, adds `reveal-ready` to `<html>` when `IntersectionObserver` exists and reduced motion is off. `<html>` already has `suppressHydrationWarning`, and next-themes only toggles its own class, so the two don't conflict.
- Tests: `__tests__/lib/pointer.test.js` covers `isInteractive`.

## Step 2 — Portrait that always glows
Files: `src/app/globals.css` (`.clay-glow`), `src/components/sections/Hero.jsx`.
- **Teal aura:** add `.clay-glow::after`, a teal glow around the whole disc: `0 0 calc(var(--glow-reach) * 3) calc(var(--glow-reach) * 0.6)` in a new `--glow-aura` token (`--accent-glow` at about 45% alpha in light mode, a brighter teal at about 40% in dark mode so it reads on the night clay).
- **Pulse with a short rest:** `@keyframes clay-pulse` over a 3.2s cycle, `infinite`, no `alternate`:
  - 0% → 40%: the aura swells from opacity 0.25 to 1 and grows from `scale(1)` to `scale(1.04)` (ease-out).
  - 40% → 75%: it fades back to 0.25 and `scale(1)` (ease-in-out).
  - 75% → 100%: rest at 0.25 (about 0.8s, under a second) before the next pulse.
  - Only opacity and transform animate, so the loop runs on the compositor.
- The aura never drops below 0.25, so the portrait always looks lit, even during the rest or while paused. The existing white highlight (`::before`) pulses on the same clock, so light and glow move together.
- It starts at 700ms, as soon as the disc has moulded.
- The loop pauser from Step 1 stops it off screen and in a hidden tab.
- Reduced motion: a steady glow (aura at 0.6, highlight at 0.5) with no pulse.
- Tests: update `GlowPause.test.jsx` if needed. CSS-only changes need no Jest test, but check both themes by eye.

## Step 3 — Job title written by pen, on a loop
Files: `src/components/sections/Hero.jsx`, `src/app/globals.css`.
- **Markup:** the subtitle `<p>` keeps the real text ("Full Stack Developer" from `summary.subtitle`), for screen readers and SEO. Inside it, the text sits in `<span class="pen-write">`, together with an `aria-hidden` nib: a small teal pen tip (`FiFeather` or `FiPenTool` from react-icons, rotated so the tip touches the baseline). Both go in a `relative inline-block` wrapper marked `data-loop`, so the loop pauser from Step 1 stops it off screen and in a hidden tab.
- **One cycle (`@keyframes pen-write`, about 5.5s, `infinite`, first cycle starts at 500ms while the hero moulds):**
  1. **Write (0–40%, about 2.2s):** `clip-path: inset(0 100% 0 0)` → `inset(0 0 0 0)` reveals the full title. The keyframe stops are deliberately uneven (fast, a short pause between words, fast…), so the words arrive in pen strokes rather than as a smooth wipe.
  2. **Hold (40–75%, about 1.9s):** the full title stays readable. The nib lifts off the end (translateY −8px, fades out).
  3. **Clear (75–88%):** the ink fades out (opacity 1 → 0). It doesn't wipe backwards, because a pen doesn't erase. The clip resets while the text is invisible.
  4. **Pause (88–100%):** blank for a moment, then the nib fades back in at the start and the next cycle writes again.
- The nib's `left` runs on the same keyframe stops as the clip, so it always sits on the edge of the ink. A second, shorter animation bobs it ±2px vertically while it writes, like handwriting.
- **Layout:** the subtitle keeps its full width while hidden (the clip doesn't change layout), so nothing below it jumps on each cycle. Use `whitespace-nowrap` so "Full Stack Developer" stays on one line at every width. It fits at the phone size. A long subtitle from the API that would overflow wraps instead, and both lines reveal together.
- **Accessibility:** screen readers read the text once; the animation is visual only. Because the loop runs indefinitely, WCAG 2.2.2 (Pause, Stop, Hide) applies. It is covered by stopping under reduced motion, pausing off screen, and pausing while the pointer hovers the title or keyboard focus is in the hero.
- **Reduced motion:** the title is shown complete and still, with no nib.
- Tests (`__tests__/components/sections/Hero.test.jsx`): the subtitle text is exposed exactly once to the accessibility tree, the nib is `aria-hidden`, the wrapper has `data-loop`, and with no subtitle no pen markup renders.

## Step 4 — Sections animate in on scroll
New: `src/components/RevealObserver.jsx` (client, mounted in `Providers`). CSS goes in `globals.css`.
- **Markup (server components only gain attributes):** add `data-reveal` and an inline `--reveal-i` (stagger index):
  - `ProjectCard` `<article>`: `--reveal-i = index % 2`, so each row of the grid staggers.
  - `About`: the bio card, each `Timeline` card, and each timeline `<li>` (the index inside its list).
  - `Skills`: the card, and each chip's `<li>` (index, capped so the last chip starts by 600ms).
- **Observer:** one `IntersectionObserver` (threshold 0.15, rootMargin `0px 0px -10% 0px`) sets `data-revealed` and unobserves, so each element plays once. Elements already in view on load reveal immediately. A `MutationObserver` marks `[data-reveal]` nodes added later (filtering, "Show more") as revealed straight away, because View Transitions already animate those changes and the two would fight.
- **Motion, in the clay language (rise and mould, not slide and fade):**
  - Cards and tiles: `@keyframes clay-reveal` runs `opacity 0 → 1`, `translateY(24px) → 0` and `box-shadow: none →` their resting shadow (like `mould`), over 700ms on the settle curve, delayed by `calc(var(--reveal-i) * 90ms)`.
  - Skill chips: `scale(0.85) → 1` plus mould, 450ms, 30ms stagger, so they pop out of the clay one after another.
  - Timeline items: rise 12px, 80ms stagger after their card.
  - Use `animation`, not `transition`, so the reveal never fights the `.clay-press` hover transitions.
- **Safety:** hiding only applies under `html.reveal-ready [data-reveal]:not([data-revealed])`. Without JS, without IntersectionObserver, under reduced motion or in print, everything stays visible. If the observer throws, it removes `reveal-ready`.
- Tests: `__tests__/components/RevealObserver.test.jsx` covers marking on intersect, unobserving, marking added nodes immediately, cleanup on unmount, and doing nothing without IntersectionObserver. Section tests check that `data-reveal` and `--reveal-i` are set.
- E2E (`e2e/interactions.spec.js`): scroll to `#projects` and expect the cards to have `data-revealed`. With `reducedMotion: "reduce"`, everything is visible on load.

## Step 5 — 3D skill chips that come out of the surface
Files: `src/components/sections/SkillChip.jsx`, `src/lib/ui.js`, `src/app/globals.css`, `tailwind.config.js`.
- **New tokens.** Under the Matching Layers Rule, every shadow a chip moves between lists the same layers:
  - `--shadow-lifted`: the five `raised` layers at about double the offset and blur. Linked chips go raised → lifted on hover → pressed-deep on click.
  - `--shadow-chip-rest` / `--shadow-chip-lifted`: four layers each (two outer, two inset), so a plain chip eases from sunken (inset) to raised. It literally comes up out of the surface.
- **Recipe `liftChip` in `ui.js`:** `transform-gpu [transform-style:preserve-3d]`, a 280ms transition on transform and box-shadow with the settle curve, and on hover/focus-visible: `translateY(-3px) scale(1.06)` plus the lifted shadow.
- **Tilt:** in `SkillChip`, `onPointerMove` (mouse only, gated by `LIGHT_QUERY`) sets `--rx`/`--ry` (max ±10°) from the pointer's position over the chip. The transform becomes `perspective(500px) rotateX(var(--ry)) rotateY(var(--rx)) …`. On leave it resets to 0 and eases back.
- **Parallax:** the logo plate gets `translateZ(14px)` and the count badge `translateZ(8px)`, so they float above the chip as it tilts.
- **Cursor:** `cursor-pointer` on linked chips. Plain chips keep the default cursor (decision B) but get the same lift and tilt.
- **Press:** a linked chip on `:active` goes to `pressed-deep` at `scale(0.98)`, so it lifts on hover and dents on click. This replaces "press in on hover" for chips only, and DESIGN.md records the exception.
- Reduced motion: no tilt, no scale, shadow change only.
- Tests (`SkillChip.test.jsx`): a pointer move sets `--rx`/`--ry` in range, leaving resets them, a touch pointer doesn't tilt, the click still sends `FILTER_EVENT`, and the plain chip gets the lift classes but no link.

## Step 6 — Clay cursor with a moving trail
New: `src/components/ClayCursor.jsx` (client, mounted in `Providers`), with pure helpers in `src/lib/cursor.js`.
- **Look:** `aria-hidden`, `pointer-events: none`, fixed elements in a cursor layer at `z-50`:
  - **Dot:** 8px, `bg-accent`. It follows the pointer exactly (`translate3d`, written once per rAF).
  - **Ring:** 34px, transparent, with `--shadow-dimple`, so it reads as a soft dent pressed into the clay. It trails with the lamp-like lag (`easeToward`, factor ≈ 0.18), leans with the pointer light (it uses the same `--kx`/`--ky`), and works in both themes.
  - **Trail:** 5 small dents (6px down to 3px, `--shadow-inset-sm`), each following the one before it with a little more lag, so moving the mouse draws a short comet of fading dents through the clay. Opacity falls along the trail (0.6 → 0.1). When the pointer stops, the dents catch up and merge into the ring, so a still cursor is just the dot and the ring.
- **Movement effect:** the ring stretches along its direction of travel in proportion to speed, capped at 1.35× (rotate to the angle of travel, `scaleX(1 + v)` and `scaleY(1 − v/2)`), like a finger dragging through soft clay, and settles round when the pointer stops. With the trail behind it, a fast sweep reads as a groove that closes up behind the pointer. The rAF loop stops once every piece has caught up, so an idle page does no work.
- **States** (`data-state` on the layer):
  - Over anything `isInteractive` (including linked skill chips), the ring grows to 52px and switches from the dent to a raised rim (`shadow-raised` layers), the dot shrinks to 4px and the trail hides.
  - Over plain skill chips (decision B), the ring keeps its normal dent, so they don't look clickable.
  - On press, the ring shrinks to 0.85 and `ClayDimples` still leaves its dent.
  - Over text inputs, textareas and `[contenteditable]`, everything hides and the native text cursor shows.
  - When the pointer leaves the window, everything fades out.
- **Native cursor:** `html.clay-cursor, html.clay-cursor * { cursor: none }` except fields. The class is added only after the component mounts and `LIGHT_QUERY` matches, so touch devices, reduced motion and a JS failure all keep the normal cursor. It is removed on query change and unmount.
- **Project dialog (decision D):** a `MutationObserver` watches for `dialog[open]`. When a dialog opens, the cursor layer is moved into it (`dialog.append(layer)`) so it renders in the top layer above the dialog, positioned `fixed` as before. When the dialog closes, the layer moves back to `<body>`. This follows the pattern `ClayDimples` uses for its local layer inside the dialog.
- **Performance:** passive `pointermove`, one rAF for the dot, ring and trail, transforms and opacity only. Pause while the tab is hidden.
- Tests:
  - `__tests__/lib/cursor.test.js`: the stretch maths (speed → scale, cap, angle), the trail's follow chain, and settling.
  - `__tests__/components/ClayCursor.test.jsx`: it renders nothing and sets no class when the query fails. With the query matching (stub `matchMedia`), it sets `html.clay-cursor`, moves on `pointermove`, renders 5 trail dents, sets `data-state="hover"` over a button but not over a plain chip, hides over an input, moves the layer into an opened dialog and back on close, and cleans up on unmount.
- E2E: with a mouse, `html` has `clay-cursor` and the ring follows `page.mouse.move`. Open a project dialog and the cursor layer is inside it. With `reducedMotion: "reduce"` or a mobile viewport, there is no class.

## Step 7 — Tune the whole page together
- Run `npm run dev` and check every effect in light and dark, at phone, tablet and desktop widths, with reduced motion on and off, and in Safari and Firefox (`clip-path` keyframes, `preserve-3d`).
- Timing on load: hero mould 0–1.3s, first pen stroke from 0.5s, glow pulse from 0.7s. After that the pen (5.5s cycle) and the glow (3.2s cycle) loop side by side. Check that together they feel calm, not busy; if not, slow the glow or lengthen the pen's hold, not the writing.
- Performance: record a scroll and a mouse sweep in the DevTools Performance panel. There should be no long tasks and no layout thrash; the ring, dot, tilt and reveals are transform/opacity only.
- Optionally run the `impeccable-motion-reviewer` agent on captures of each effect.

## Step 8 — Documentation
- `DESIGN.md` (Motion line and Don'ts) and `.impeccable/design-full.md` → Motion. Add the clay cursor and its trail, the looping pen title, scroll reveal, chip lift/tilt and the pulsing teal glow, with their timings and reduced-motion paths. Remove "Don't add other entrance or scroll-reveal animations" and update the text and teal rules as described in Context. Add the new shadow tokens to Elevation.
- `CLAUDE.md`: add `ClayCursor` and `RevealObserver` to the client-component list, mention `data-reveal` / `--reveal-i` for new sections, and mention `liftChip`, and mention `data-loop` for any decorative loop (paused off screen).

## Step 9 — Verify and ship
`npm test`, `npm run test:coverage` (threshold unchanged), `npm run lint`, then (ask before running, because the dev server may be up) `npm run build` and `npm run test:e2e`. Commit each step separately on `add-animation`.
