# Plan: a responsive clay surface (pointer light, clay dimples, breathing portrait)

Status: all phases done (2026-12-13). Not committed. Branch: `add-animation`.

## Goal

Make the whole one-page portfolio respond to the mouse and to clicks, and give the profile picture a light, slow glow, all inside the "Moulded Sage" world in `.impeccable/design-full.md`. The site should feel like soft clay under a lamp. Content, layout, copy and behaviour don't change.

## Decisions already made (2026-12-13)

- **Portrait glow: clay light only.** The disc's light-side highlight slowly brightens and fades. No teal and no new colour.
- **Mouse movement: whole page, subtle.** The cursor acts as the light source, so every raised and inset shadow leans away from it.
- **Click: a dimple anywhere on the clay.** Clicking any clay surface, not only controls, leaves a soft dimple that fills back in.
- **No animation library.** Everything here is CSS custom properties, CSS animations and a few small pointer listeners. GSAP or Motion would add 25 to 40 KB and client-only code without enabling anything this plan needs. See "Library check".

## Concept

There is one physical idea: **the visitor's hand is the lamp and the clay is soft.**

1. **The light moves.** The cursor's position sets where the light comes from, so every shadow pair on the page leans a few pixels away from it. The two-shadow logic never changes; only the angle of the lamp moves.
2. **The clay gives.** A click presses a shallow dimple into the clay at that exact spot, and the dimple fills back in.
3. **The portrait breathes.** The highlight on the portrait disc slowly swells and settles, like light on a curved surface.
4. **The screenshots can be explored.** Moving over a project screenshot pans it gently, revealing the parts the 16:10 crop hides. This is the one pointer effect that also carries information.

Guardrails from DESIGN.md that this plan keeps:
- **One Clay Rule:** no new fills and no gradients on surfaces. The glow and the dimples are made of shadows only.
- **Matching Layers Rule:** shadow tokens keep the same layer count and order. Only their offsets become variables.
- **Up Means Touchable:** the dimple appears on click only, never on hover, and the cursor stays the default arrow on clay that isn't clickable. That way, empty clay never pretends to be a button. You chose "anywhere"; this is how it stays honest.
- **Motion rules:** depth animates and position doesn't (except the screenshot pan, which is content). Every effect has a reduced-motion path.

## The pieces

### 1. Pointer light (whole page)

**What the visitor sees:** moving the mouse to the right makes the dark shadows lean left and the highlights lean right, and the same for every direction. It is subtle: offsets change by at most ±40%. The light follows the cursor with a slow, lamp-like lag: about 60% of the way in 200ms, settled in about 1s (measured; the first estimate of 0.6s was wrong).

**Hard constraint: never flip the light.** Soft UI reads depth only because the light comes from the upper left. If the shadows ever inverted, raised elements would look sunken. The lean is therefore clamped: a 5px offset ranges between 3px and 7px and never changes sign.

**How:**
- In `globals.css`, add two custom properties, `--lx` and `--ly`, from -1 to 1 and defaulting to 0 (so the default is exactly today's look).
- Rewrite each shadow token's offsets as `calc()` expressions. Example: the raised dark layer `5px 5px 10px` becomes `calc(5px * (1 - 0.4 * var(--lx))) calc(5px * (1 - 0.4 * var(--ly))) 10px`, and the highlight layer is its negative. This applies to every token: raised-lg, raised, pressed, pressed-deep, inset, field, inset-sm, raised-accent and pressed-accent. The small-screen raised-lg override gets the same treatment.
- Add a new client component, `src/components/PointerLight.jsx`, mounted once from `Providers`:
  - It tracks the pointer on `window`. Each frame, it eases the current light toward the cursor's position relative to the viewport centre (a factor of about 0.08 per frame, which gives the ~0.6s lag).
  - It writes `--lx` and `--ly` onto `<html>`.
  - It rounds values to steps of 0.02, so tiny moves don't restyle the page.
  - It stops its animation loop once the light has settled, so an idle page does no work.
- **When it is off** (the default light stays exactly as today):
  - `prefers-reduced-motion: reduce`;
  - devices without a precise pointer (`(hover: hover) and (pointer: fine)` doesn't match, which covers phones and tablets);
  - hidden tabs;
  - while the page is scrolling, so scroll stays smooth. The light catches up when scrolling stops.
- **Keyboard and touch:** these users see today's static light, which loses nothing.

**Risk: performance.** Changing two variables on `<html>` repaints every blurred shadow on the page. Controls also have a 200ms `box-shadow` transition, which restarts whenever the variables change.
- Budget: with Chrome DevTools CPU throttled 4×, moving the pointer continuously over the projects section must produce no frame longer than 16ms in a trace. Measure this in Phase 1 before building anything else.
- Mitigations, in order:
  1. Coarser rounding (0.05).
  2. Leave out the `box-shadow` property from control transitions while the light is moving: set `data-light-moving` on `<html>`, and remove it once the light settles.
  3. Fallback: limit the light to the hero and to the project card under the pointer. To do that, set the variables on those elements instead of `<html>`.

### 2. Clay dimple on click (anywhere)

**What the visitor sees:** a click leaves a round, shallow dimple, about 28px across, at the exact point of the press. It is drawn with an inset shadow pair: dark at the upper left and light at the lower right, matching the inset tiles. The dimple fills back in over about 700ms with the settle curve, and fades out as it fills. It appears on press (`pointerdown`) for mice and pens, and on `click` for touch, so a scroll swipe doesn't leave dimples.

**How:**
- Build it into the same client component, or a sibling `ClayDimples.jsx`. It draws dimples in a fixed layer with `pointer-events: none`.
- At most 6 dimples exist at once; the oldest is removed first. Each one removes itself on `animationend`.
- A new keyframe, `dimple`, animates the dimple's own inset shadow from full to `none` and its opacity from 1 to 0. Like the hero entrance, it animates shadow only.
- **Where no dimple appears:**
  - images (screenshots, the portrait, skill logos), so pictures aren't stamped;
  - text fields and textareas, so typing stays clean;
  - teal-filled elements (`.bg-accent`), because they already press into the accent and a clay dimple on teal would be off-colour;
  - text selection drags (pointer moved more than 4px before release; only the press makes a dimple);
  - right-clicks and modifier-key clicks.
- **Inside the open project dialog,** the dimple is placed in the dialog, which sits in the browser's top layer; otherwise the page-level layer would hide behind it.
- **The dimple's shadows also follow the pointer light,** because they use the same variables.
- **Reduced motion:** the dimple appears at its final depth and fades in about 300ms with no shrinking. It is feedback, so it stays.
- **Accessibility:** the dimple layer is `aria-hidden`, so screen readers see no change. Keyboard activation (Enter or Space) makes no dimple, because there is no pointer position; buttons still press as they do today.

### 3. Breathing portrait highlight (clay light only)

**What the visitor sees:** after the hero entrance finishes (about 1.4s), the light on the portrait disc's upper-left edge slowly swells brighter and wider, then settles back. One breath takes about 7s and loops gently. It never shifts to teal and never flashes.

**How:**
- Add a `::before` layer on the portrait disc that carries only a brighter highlight: `#FFFFFF` in light mode, and a raised night highlight around `#33433C` in dark mode (to be confirmed by eye in Phase 3).
- Animate only that layer's `opacity`, between 0 and 0.75, over 3.5s `ease-in-out`, `infinite alternate`. Opacity animations run on the compositor, so the loop costs almost nothing per frame. This is the reason not to animate `box-shadow` directly in a loop.
- The highlight's offsets use the pointer-light variables, so the glow also leans with the cursor.
- **Pausing:** pause the loop when the hero is off screen (an IntersectionObserver toggles `animation-play-state`) and when the tab is hidden. Loops that aren't needed must stop when nobody can see them.
- **Reduced motion:** no loop. The highlight rests at a steady low brightness (opacity 0.35), so the portrait still looks lit.
- The Hero component stays a server component. The observer lives in the client component from Piece 1, which finds the disc by a `data-glow` attribute.

### 4. Screenshot pan on project cards (desktop pointer)

**What the visitor sees:** moving over a project screenshot slides it within its well toward the part under the pointer, for example the right edge when the pointer is near the right. This reveals what the left-top crop hides. Leaving the screenshot eases it back to the left-top crop. The existing 103% hover zoom stays.

**How:**
- In `ProjectCard.jsx` (already a client component), a `pointermove` on the image well sets `--px` and `--py` (0 to 100%) on the well, at most once per frame.
- The image's `object-position` becomes `var(--px, 0%) var(--py, 0%)`, with a 600ms settle-curve transition. Only the image moves; the card and well stay still, as the hover rule requires.
- Runs only on precise pointers. With reduced motion, the pan is off and the crop stays as it is today.

## Library check (GSAP?)

None of the four pieces needs one:
- the light is two CSS variables and an easing loop of about 30 lines;
- the dimple and the glow are CSS keyframes;
- the pan is one CSS variable.

GSAP would be worth adding later only for a scroll-scripted showpiece. If one is ever added, load it only in the client component that uses it.

## Files

| File | Change |
|---|---|
| `src/app/globals.css` | `--lx`/`--ly` defaults; light-aware shadow tokens; `dimple` and `breathe` keyframes; portrait `::before` highlight; reduced-motion rules |
| `tailwind.config.js` | `dimple` and `breathe` animations |
| `src/components/PointerLight.jsx` (new) | pointer light, dimples, glow pause observer |
| `src/components/Providers.jsx` | mount `PointerLight` |
| `src/lib/pointer.js` (new) | pure helpers: easing, clamping, rounding, where dimples are skipped (testable without a DOM) |
| `src/components/sections/Hero.jsx` | `data-glow` on the portrait disc |
| `src/components/sections/ProjectCard.jsx` | screenshot pan |
| `__tests__/lib/pointer.test.js`, `__tests__/components/PointerLight.test.jsx` (new) | unit tests |
| `__tests__/components/sections/ProjectCard.test.jsx`, `Hero.test.jsx` | updated tests |
| `e2e/interactions.spec.js` (new) | browser checks |
| `.impeccable/design-full.md`, `DESIGN.md`, `.impeccable/design.json` | document the light, dimple, glow and pan |

## Phases

Each phase ends with `npm test` and `npm run lint` passing, then a look at the rendered page in light and dark, at desktop and phone sizes.

1. **Pointer light + performance gate.**
   - Build the light-aware tokens and `PointerLight` (light only).
   - Run the DevTools 4× throttle trace.
   - Decide here between whole page and the fallback scope. Report the numbers before moving on.
2. **Clay dimple.**
   - Build the dimple layer with the skip rules and the dialog case.
   - Unit tests: a dimple is created at the click point, removed on `animationend`, and capped at 6. No dimple on images, fields, teal fills, drags, right-clicks or keyboard activation.
3. **Breathing portrait.**
   - Build the highlight layer, the loop, the off-screen and hidden-tab pause, and the reduced-motion rest state.
   - Tune the dark-mode highlight by eye.
4. **Screenshot pan.**
   - Build the pan and its tests.
5. **Verify motion.**
   - Capture each effect in normal and reduced motion, in both themes: the light sweep, a dimple on page clay, on a card, on a button and inside the dialog, a full breath of the glow, and the pan.
   - Spawn the motion reviewer, apply its fixes, and run the verdict pass (two rounds at most).
6. **Ship checks.**
   - `npm run build` and `npm run test:e2e`.
   - E2E checks: a click leaves a dimple that removes itself, no console errors, and with reduced motion emulated there is no light movement and no glow loop.
   - Update DESIGN.md's Motion section and the sidecar.
   - Ask before archiving this plan.

## Progress

### Phase 1: pointer light (done, 2026-12-13)

- **Built:**
  - light-aware shadow tokens: `--lx`/`--ly`, with `--lean` at 0.4 and `--kx`/`--ky` in `globals.css`;
  - `src/lib/pointer.js` and `src/components/PointerLight.jsx`, mounted in `Providers`;
  - tests at 100% coverage.
- **Visual check:** the light leans the shadows and never flips them. The disc offset runs from 6px (cursor bottom right) to 14px (top left) around its 10px default. Light and dark both read correctly. On phones the light never starts.
- **Lean:** I compared ±25% and ±40% side by side (`.impeccable/review/interactive/lean-compare.png`). ±25% is barely visible, so ±40% stays as the default. It is one value, `--lean`.
- **Performance gate:** pointer circling the projects section for 4s, headless Chromium with the CPU throttled 4×, measured as time between frames.

  | Variant | Frames over 20ms | p95 | Worst frame |
  |---|---|---|---|
  | Light off (baseline) | 1–2 of ~238 | 16.8ms | 33–67ms |
  | Light on, first version | 67 of 167 | 33.4ms | 67ms |
  | + 0.05 steps, shadow transitions paused via an attribute | 3–11 of ~230 | 16.8ms | 50–117ms |
  | + the pause folded into the same variable write (kept) | 5–6 of ~234 | 16.8ms | 50ms |

- **Gate decision:** the plan's literal bar ("no frame over 16ms") can't be met, because the baseline itself has 33–67ms frames in this environment. Judged against the baseline instead, the kept version holds a steady 60fps (p50 and p95 equal to the baseline) and adds about 4 long frames in 4 seconds at 4× throttle. **The whole-page light ships; no fallback scope is needed.**
- **Mitigation that shipped:** raised controls now transition `var(--press-transition)`, which defaults to `box-shadow, background-color, color`. PointerLight drops `box-shadow` from it while the light moves and restores it once the light settles. This is set in `src/lib/ui.js` and in the Navbar links.
- **Limitation:** headless Chromium renders shadows in software. A real GPU should do better, but I haven't measured one. Run a DevTools performance trace on a low-end laptop before shipping.

### Phase 2: clay dimple (done, 2026-12-13)

- **Built:**
  - `src/components/ClayDimples.jsx`, mounted in `Providers`;
  - in `globals.css`: the `--shadow-dimple` token, the clipped dimple layers, and the `clay-dimple` keyframes plus a reduced-motion version;
  - 17 tests, at 100% coverage.
- **Behaviour:**
  - a mouse or pen makes the dimple on press, and a drag of more than 4px cancels it (text selection);
  - a touch makes it on tap, so a swipe leaves nothing (checked on a phone viewport);
  - no dimple on images, fields, teal fills, `[data-no-dimple]`, right-clicks, modifier-key clicks, the scrollbar, the dialog backdrop or keyboard activation;
  - at most 6 at once, each removed when its animation ends;
  - inside the open dialog, dimples go into a clipped layer in the dialog itself.
- **Timing change from the plan:** I first used the settle curve for the whole 700ms, but then the dimple vanished after about 150ms. Now it sinks in over the first 10% with the settle curve and fills back in evenly over the rest of 800ms, so it is visible for about half a second. Under reduced motion it appears at full depth and fades in 300ms.
- **Visual check** (`.impeccable/review/interactive/dimple/montage.png`): it reads on page clay, cards, pills and in the dialog, in light and dark. Dark mode is fainter, like dark inset tiles. The dimple is drawn above content, so a click on text briefly shades a few letters; that is acceptable for under a second.

### Phase 3: breathing portrait (done, 2026-12-13)

- **Built:**
  - `.clay-glow` in `globals.css`: a highlight-only `::before` layer with the `clay-breathe` keyframe, plus the `--glow-light` and `--glow-reach` tokens;
  - `data-glow` and `clay-glow` on the Hero portrait disc;
  - `src/components/GlowPause.jsx`, mounted in `Providers`;
  - tests at 100% coverage.
- **Behaviour:**
  - starts 1.4s after load, once the hero entrance has finished;
  - opacity 0 ↔ 0.75 over 3.5s ease-in-out, alternating, so one breath takes 7s;
  - only opacity animates, so no shadows are repainted;
  - the glow's offsets follow the pointer light;
  - its size follows the disc: 6px on phones, 12px from 640px.
- **Colours:** white (`#FFFFFF`) in light mode and `#34463F` in dark, tuned by eye. Both are the clay's own light, never teal.
- **Pausing:** checked in a real browser at 1440px and 390px. The glow runs at the top, pauses (`playState: paused`) when the portrait scrolls away, and resumes on return. A hidden tab pauses it too.
- **Reduced motion:** no loop. The highlight rests at opacity 0.35.
- **Captures:** `.impeccable/review/interactive/glow/montage.png` (low, mid and peak in light and dark, plus reduced motion) and `montage-phone.png`.

### Phase 4: screenshot pan (done, 2026-12-13)

- **Built:**
  - in `ProjectCard.jsx`: `usePan` and an exported `panPosition` helper;
  - the card screenshot's `object-position` now reads `var(--px,0%) var(--py,0%)`;
  - the transition is split: the zoom keeps its 500ms `ease-out`, and the pan eases over 600ms with the settle curve;
  - 7 new tests, at 100% coverage.
- **Behaviour:** a mouse or pen over the screenshot sets `--px`/`--py` once per frame, and leaving removes them, which eases the crop back to the left top. Touch, coarse pointers and reduced motion don't pan (it shares `LIGHT_QUERY` with the light). The dialog's screenshot is unchanged.
- **Finding:** the live screenshots are wider than the 16:10 well (height to width about 0.5), so the pan mostly reveals the cropped right edge. On the Electrons card, the header's Logout button comes into view. Checked in a real browser (`.impeccable/review/interactive/pan/montage.png`); a phone tap leaves `--px` unset.

## Success criteria

- Moving the mouse visibly re-lights the whole page, yet raised elements always read as raised: the light never flips.
- No trace frame is longer than 16ms under 4× CPU throttle while the light moves. Otherwise, the fallback scope ships and the reason is recorded here.
- A click on any clay surface leaves a dimple; images, fields, teal fills, drags and keyboard activation don't.
- The portrait breathes about every 7s, pauses off screen and in hidden tabs, and rests lit under reduced motion.
- Phones and keyboard users get today's look with nothing broken. Touch taps still leave dimples.
- Unit coverage stays at or above the threshold, and the E2E, build and lint checks pass.

## Open questions

- Should a dimple also appear on a tap on phones? It is planned as yes, since a tap is a click. Say if you'd rather keep phones quiet.
- How strong should the lean be? It is planned as ±40% of each offset. Phase 1 will show ±25% and ±40% side by side before committing.

### Phase 5: motion review (done)

Captures in `.impeccable/review/interactive/p5/` and `fix1/`. Two rounds with the motion reviewer, both "fix"; the last items were fixed and verified here after round 2.

- **Hover and press easing while the light moves.** Phase 1's speed fix had dropped the 200ms shadow ease from every control while the light moved, so hovers snapped. Now `.clay-press` (globals.css) keeps box-shadow in the transition for the hovered, pressed or just-left control (`data-press-easing`, removed on the box-shadow `transitionend`, with a 1s fallback; never on `transitioncancel`, which a light step fires when it re-targets the ease). Idle controls still drop it, which keeps the Phase 1 budget. The press curve is back to `cubic-bezier(0.4, 0, 0.2, 1)`. Per-frame samples (`fix1/hover-samples.json`) show hover in and out easing to rest in both themes.
- **The ~74ms hover-out stall** is one long paint frame in headless Chromium, no scripts and no style recalculation, and appears equally with the light off (`fix1/hover-out-stall.json`, three runs each). Not caused by this work.
- **Dimples and ink.** No dimple where the 28px disc would touch letters, icons or pictures (`nearInk`); near a surface's edge it is clipped to that surface (`clipToSurface`). Consequence: pills get no dimple (their 16px padding is narrower than the disc); they still press in. `fix1/dimple3-report.json`, `fix1/montage-dimple3.png`.
- **Pan** verified along a real 80-step path: 0% before, follows 10% → 90%, back to 0% on leave (`fix1/pan-report.json`). The earlier "reset" was smooth scrolling in the capture script.
- **Reduced motion, dark:** dimple fades only; glow rests at 0.35 with no animation.
- **Docs:** `.impeccable/design-full.md` Motion documents all four effects, `DESIGN.md` gains a Motion line, `.impeccable/design.json` has the motion tokens. The light's lag is about 60% in 200ms and settles in about 1s (the plan's 0.6s was wrong).
- **Not captured:** a mid-hero frame of the glow overlapping the mould (the glow starts at 1.4s, after the mould ends at about 1.3s); no trace from a real GPU browser.

### Phase 6: ship checks (done)

- `npm run build` passes; the page is 11.2 kB (92.7 kB first load), and the new CSS (`clay-press`, `clay-dimple`, `clay-breathe`, the `--kx` shadow offsets) survives minification.
- `npm run test:e2e`: 20 passed, including the new `e2e/interactions.spec.js` (light follows and resets, dimple on bare clay and none on text, the portrait breathes, the screenshot pans and resets, and under reduced motion the light stays at 0 and the portrait rests at 0.35 with no animation).
- `npm test`: 272 passed, 100% coverage; lint clean.
- No packages added.
