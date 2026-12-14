---
name: Jamil — Full Stack Web Developer
description: A one-page portfolio moulded from a single sage material, where shipped apps are pressed up into raised cards.
colors:
  sage-clay: "#dce6e1"
  sage-shadow: "#afc1b9"
  control-shadow: "#9db1a7"
  sage-highlight: "#f7fffb"
  logo-plate: "#f4f8f6"
  forest-ink: "#15302a"
  moss: "#40564d"
  lichen: "#54675e"
  deep-teal: "#0f766e"
  pressed-teal: "#115e59"
  teal-shade: "#0a5650"
  teal-glow: "#169a90"
  on-teal: "#ffffff"
  success-green: "#065f46"
  danger-red: "#b91c1c"
  night-clay: "#1c2622"
  night-well: "#151d1a"
  night-well-edge: "#64786f"
  night-shadow: "#121916"
  night-control-shadow: "#0d1310"
  night-highlight: "#26332e"
  night-ink: "#e2eee8"
  night-moss: "#a9bdb4"
  night-lichen: "#8fa39a"
  night-teal-ink: "#5ec9b8"
  night-success: "#6ee7b7"
  night-danger: "#fca5a5"
typography:
  display:
    fontFamily: "Space Grotesk, Inter, system-ui, sans-serif"
    fontSize: "4.25rem"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  display-tablet:
    fontFamily: "Space Grotesk, Inter, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  display-phone:
    fontFamily: "Space Grotesk, Inter, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Space Grotesk, Inter, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.11
    letterSpacing: "-0.025em"
  title-featured:
    fontFamily: "Space Grotesk, Inter, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Space Grotesk, Inter, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  lead:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.625
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.43
rounded:
  well: "14px"
  tile: "16px"
  bar: "20px"
  card: "34px"
  pill: "9999px"
spacing:
  tap: "44px"
  tile-y: "16px"
  tile-x: "20px"
  card-sm: "24px"
  card-lg: "40px"
  section-sm: "64px"
  section-lg: "80px"
components:
  button-primary:
    backgroundColor: "{colors.deep-teal}"
    textColor: "{colors.on-teal}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "14px 28px"
    height: "{spacing.tap}"
  button-primary-hover:
    backgroundColor: "{colors.pressed-teal}"
    textColor: "{colors.on-teal}"
  button-secondary:
    backgroundColor: "{colors.sage-clay}"
    textColor: "{colors.forest-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "14px 28px"
    height: "{spacing.tap}"
  button-text:
    textColor: "{colors.pressed-teal}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 8px"
    height: "{spacing.tap}"
  icon-button:
    backgroundColor: "{colors.sage-clay}"
    textColor: "{colors.moss}"
    rounded: "{rounded.pill}"
    size: "{spacing.tap}"
  nav-link:
    textColor: "{colors.moss}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "{spacing.tap}"
  nav-link-active:
    backgroundColor: "{colors.deep-teal}"
    textColor: "{colors.on-teal}"
  card:
    backgroundColor: "{colors.sage-clay}"
    rounded: "{rounded.card}"
    padding: "24px"
  inset-tile:
    backgroundColor: "{colors.sage-clay}"
    rounded: "{rounded.tile}"
    padding: "16px 20px"
  input:
    backgroundColor: "{colors.sage-clay}"
    textColor: "{colors.forest-ink}"
    rounded: "{rounded.well}"
    padding: "12px 16px"
  skill-chip:
    textColor: "{colors.forest-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "8px 16px 8px 8px"
  skill-chip-link:
    backgroundColor: "{colors.sage-clay}"
    textColor: "{colors.forest-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "6px 12px 6px 8px"
    height: "{spacing.tap}"
  logo-plate:
    backgroundColor: "{colors.logo-plate}"
    rounded: "{rounded.pill}"
    size: "28px"
  status-badge:
    textColor: "{colors.forest-ink}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
  tooltip:
    backgroundColor: "{colors.forest-ink}"
    textColor: "{colors.sage-clay}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
---

# Design System: Jamil — Full Stack Web Developer

## Overview

**Creative North Star: "The Moulded Sage"**

The whole page is one block of sage clay. The ground and every element on it are the same colour (#DCE6E1), and nothing is drawn on top of it: no borders, no tinted panels, no hairlines. A thing exists because the clay was pressed up into it (raised) or pressed down into it (inset), and the only evidence of either is a pair of soft shadows, one dark from the lower right and one light from the upper left. One teal accent is the only colour that is not clay, and it is spent on the actions that matter.

The world refuses the category default for developer portfolios: white cards with hairline borders, glassy sticky navigation, and an indigo accent on zinc. It also refuses decoration for its own sake. Depth has a job: raised means "you can press this" (or, for the big slabs, "this is a thing to look at"), inset means "this holds something" (a field, a tile of facts, a screenshot set into a card). Buttons physically answer a press by sinking into the surface, and anything that cannot be pressed stays flat or inset.

Light and dark ship together. The dark theme is the same material in a night-green clay (#1C2622), with the same shadow logic and the same teal accent.

**Key Characteristics:**
- One material: page and every element share the surface colour; depth comes from dual shadows.
- No borders, no tinted backgrounds, no gradients on surfaces. Two narrow exceptions: the dark-theme field edge and the light plate behind tech logos.
- Two depth states, raised and inset, with a third (pressed into the accent) for the selected or primary action.
- Pills for every action, every control at least 44px tall; large 34px slabs for section cards; 14 to 16px wells and tiles inside them.
- Space Grotesk 700 headlines over Inter body text.

## Colors

A single low-chroma sage family carries the page; one deep teal carries the action.

### Primary
- **Deep Teal** (#0F766E): fills for the primary action (Contact me, Send message, and Live site on the featured card and in the project dialog only), the active nav link, skill count badges, the availability dot, the success check circle, list bullets, skill initials badges, text selection, caret and native control accents. Always with white text on top (5.5:1), including selected text.
- **Pressed Teal** (#115E59): the hover fill of a teal pill, and the colour of every piece of accent-coloured text on the light surface (subtitle, proof-line count, dates, email links, the details text button, the logo's full stop). It is 5.9:1 on the clay, where Deep Teal would be 4.3:1.
- **Teal Shade / Teal Glow** (#0A5650 / #169A90): the inner dark and light shadow pair that makes a teal pill read as pressed in. Never used as fills or text.

### Neutral
- **Sage Clay** (#DCE6E1): the page and every element on it, including form fields in the light theme.
- **Sage Shadow / Sage Highlight** (#AFC1B9 / #F7FFFB): the two halves of the slab and inset shadows. They are the way an edge is drawn.
- **Control Shadow** (#9DB1A7): a deeper lower-right shade used only in the outer layers of control shadows (raised, raised-accent, and the zero outer layers of inset and pressed-accent), so pills and circles stand off the page more than slabs do.
- **Logo Plate** (#F4F8F6, both themes): a light 28px disc behind each technology logo, so dark logos (Prisma, Node.js) and white-backed ones (Next.js) read in dark mode. Not a surface colour; never used for panels.
- **Forest Ink** (#15302A): headings, body emphasis, labels, button text on clay, and the fill of the hero social tooltips (with clay text).
- **Moss** (#40564D): secondary text, descriptions, skill group labels, inactive nav links, icon buttons at rest.
- **Lichen** (#54675E): placeholders only (4.7:1 on the clay).
- **Success Green / Danger Red** (#065F46 / #B91C1C): contact-form status text and per-field error messages.

### Dark twin
The `.dark` class swaps the neutrals for Night Clay (#1C2622), Night Shadow (#121916), Night Control Shadow (#0D1310), Night Highlight (#26332E), Night Ink (#E2EEE8), Night Moss (#A9BDB4) and Night Lichen (#8FA39A). Form fields sit deeper than the page in a Night Well (#151D1A) and carry a 1px inner edge in #64786F (3.6:1 against the well), so empty fields stay visible; light fields and controls carry a #6F847A edge (3.1:1). In dark mode raised controls carry a 1px #64786F inner ring, and project screenshots dim to 90% brightness so they don't outshine the headings. Accent text and the focus ring become Night Teal Ink (#5EC9B8); status text becomes #6EE7B7 and #FCA5A5. Deep Teal stays the fill colour in both themes, so white-on-teal pills look the same.

### Named Rules
**The One Clay Rule.** Every element is filled with the surface colour or with Deep Teal; the only other fills are the dark-theme field well, the logo plate and the ink tooltip. If a panel needs a different background or a border to be seen, its shadow is wrong.

**The Readable Teal Rule.** Teal fills use #0F766E with white text; teal text uses the `accent-ink` token (#115E59 light, #5EC9B8 dark). Never set small text in #0F766E on the clay.

## Typography

**Display Font:** Space Grotesk 700 (via `next/font` as `--font-display`), falling back to Inter and system-ui. Applied to every h1 to h4 by the base layer, with balanced wrapping, and to the contact confirmation message. Its squared terminals give the soft clay something firm to push against.
**Body Font:** Inter (via `next/font` as `--font-sans`), falling back to system-ui. Paragraphs and list items use pretty wrapping.

### Hierarchy
- **Display** (700, line-height 1.04, tracking -0.03em): the hero headline only, in three steps: 2.75rem on phones, 3.75rem from 640px, 4.25rem from 1024px.
- **Headline** (700, 1.875rem, 2.25rem from 640px; tracking -0.025em): section titles. Each matches its nav label ("Projects", "About", "Skills", "Contact").
- **Title** (700, tracking -0.025em): card and column headings at 1.25rem; the featured project and the dialog title at 1.5rem.
- **Lead** (500, 1.125rem, line-height 1.625, Forest Ink): the first sentence of the About bio. The rest of the bio continues in Body, in Moss.
- **Body** (400, 1rem, line-height 1.625; capped near 65ch with `max-w-prose` or `max-w-xl`): bios and descriptions, in Moss. Card descriptions drop to 0.875rem.
- **Label** (500 to 600, 0.875rem): buttons, nav links, form labels, chips, dates, and skill group labels (Inter 600 in Moss, never the display face). Definition-list keys drop to 0.75rem at 500 in Moss. Numbers that count or date use tabular figures.
- **Proof line** (600, 1rem, 1.125rem from 640px, Forest Ink with the count in accent ink): "N apps shipped and live: see the work" under the hero subtitle, linking to the projects.

## Layout

One centred column, 1024px wide (`max-w-5xl`), with 20px side padding on phones and 24px from 640px. Sections stack vertically with 64px top and bottom padding (80px from 640px) and a 32 to 40px gap between the section title and its content. Inside cards the padding is 24px on phones and 32 to 40px from 640px. Breakpoints are Tailwind's defaults: 640px, 768px, 1024px.

- **Header:** sticky, with a clay band behind the floating bar so scrolled content never shows above it.
- **Hero:** one grid with three arrangements, so the single portrait image moves rather than loading twice. Below 640px the text is left-aligned, the badge sits on top, and a 72px portrait sits beside the name, so the Projects heading and the top of the featured card show on a 390×844 screen. From 640px it stacks and centres with a 208px portrait above the text; from 1024px the 240px portrait sits to the right, text left.
- **Cards:** split into 5-column grids from 768px (bio takes 3, facts take 2; contact text takes 2, the form takes 3).
- **Projects:** a two-column grid from 640px. The featured project spans both columns; from 1024px its screenshot takes 3/5 of the width beside its text, and below that it stacks.

Spacing is generous on purpose: shadows need room to fall. Neighbouring raised elements keep at least 12px between them (skill chips 12 to 16px, action pills 10 to 16px, cards 32 to 48px). Every interactive control, including inline text links, is at least 44px tall.

## Elevation & Depth

Depth is most of the vocabulary. Every soft shadow is a pair: a dark shade offset down and right, Sage Highlight offset up and left, at the same distance and blur.

**Shadow Vocabulary**
- **Raised large** (`10px 10px 20px` Sage Shadow, `-10px -10px 20px` highlight; 6px and 12px below 640px): section cards, the nav bar and the portrait disc from 640px (on phones the small portrait disc uses the raised shadow).
- **Raised** (`5px 5px 10px` Control Shadow, `-5px -5px 10px` highlight, plus two zero inset layers and the control edge): pills, icon circles and linked skill chips at rest.
- **Pressed** (two zero outer layers, plus `inset 5px 5px 10px` Sage Shadow, `inset -5px -5px 10px` highlight and the control edge; `shadow-pressed`): a clay control while hovered.
- **Pressed deep** (two zero outer layers, plus `inset 7px 7px 14px` Control Shadow, `inset -4px -4px 8px` highlight and the control edge; `shadow-pressed-deep`): a clay control while clicked, so a press reads as more than a hover.
- **Inset** (two zero outer layers in Control Shadow and highlight, plus `inset 5px 5px 10px` Sage Shadow and `inset -5px -5px 10px` highlight): fact tiles, screenshot wells, the availability badge, the portrait ring, and the contact confirmation panel.
- **Field** (the inset pair plus an inset 1px well edge: #6F847A in light, 3.1:1, and #64786F in dark, 3.6:1 against the well; `shadow-field`): form inputs only.
- **Control edge** (`--control-edge`): a 1px inner ring, #6F847A in light (3.1:1, where the shadow pair alone reaches only 1.8:1) and #64786F in dark (3.3:1, where night shadows alone are about 1.15:1). It is the last layer of raised, pressed and pressed deep.
- **Raised accent** (the raised outer pair, plus two zero inset layers in Teal Shade and Teal Glow): a teal pill at rest.
- **Pressed accent** (two zero outer layers, plus `inset 3px 3px 6px` Teal Shade and `inset -3px -3px 6px` Teal Glow): a teal pill while hovered or pressed, and the active nav link.
- **Small inset** (`inset 2px 2px 4px` dark, `inset -2px -2px 4px` light; `shadow-inset-sm`): tech-stack chips on project cards.
- **Lifted** (`9px 9px 18px` Control Shadow, `-9px -9px 18px` highlight, plus the raised shadow's zero inset layers and control edge; `--shadow-lifted`): a linked skill chip while hovered or focused. Same five layers as raised and pressed deep, so it eases.
- **Chip rest / chip lifted** (`--shadow-chip-rest`: two zero outer layers plus the small inset pair; `--shadow-chip-lifted`: a `6px 6px 12px` raised pair plus two zero inset layers): a plain skill chip sunk into the clay, and the same chip risen out of it on hover. Four matching layers, so it eases from sunken to raised.
- **Cursor dent** (`--shadow-cursor-dent`: an `inset 3px 3px 6px` pair and a faint 1px edge): the clay cursor's ring.
- **Dialog** (`0 25px 50px -12px` at rgb(10 24 20 / 0.45); `shadow-dialog`): the project details dialog only. It floats over a dimmed backdrop, where the light half of a soft shadow pair would glow, so it is the one place that uses a plain drop shadow.

### Named Rules
**The Matching Layers Rule.** Shadows a control moves between list the same layers in the same order, so it eases over 200ms instead of snapping: raised, pressed and pressed deep share five (two outer, two inset, the control edge); raised-accent and pressed-accent share four. A new shadow that a control moves between must keep that shape.

**The Visible Edge Rule.** Every field and every control has a boundary of at least 3:1, in both themes, drawn as a 1px inner ring inside the shadow, never as a border. These are the only lines on the page.

**The Up Means Touchable Rule.** At control scale, raised means pressable. A chip, badge or tile that does nothing sits flat or inset; a field is never raised; a button never rests inset. Only the large slabs (cards, nav bar, portrait disc) are raised without being pressable. One exception, the owner's decision (2026-12-14): a plain skill chip rises out of the clay while hovered, but rests sunk in, so at rest it never claims to be clickable; it takes the hand pointer like every skill chip.

## Shapes

Every action is a full pill or a circle. Containers round in three steps: section cards and the dialog at 34px, the floating nav bar at 20px, inset tiles and screenshot wells at 16px, and form fields and the image inside a well at 14px. Screenshots sit inside an inset well with 10px of clay around them, at a fixed 16:10 ratio anchored to the top left at rest (a mouse over a card's screenshot pans it; see Motion), so imagery is set into the material rather than laid on it. There are no borders, apart from the dark-theme field edge; edges come from shadows.

## Motion

Motion is relief: elements rise out of or press into the clay, carrying their own shadow with them. The visitor's hand is the lamp and the clay is soft: the pointer moves the light and is itself pressed into the clay, a click dents it, skill chips rise out of it, and the portrait glows. Text stays put, with two exceptions the owner asked for (2026-12-14): the job title is typed and deleted like a typewriter, and sections rise in, text included, as they scroll into view. The screenshot pan moves image content inside its well, never the card. Arrivals use the settle curve `cubic-bezier(0.16, 1, 0.3, 1)`; exits are faster than entrances and ease in. Everything is CSS or the View Transitions API, with no motion library.

- **Hero mould (the one authored moment):** on load, each relief element animates its box-shadow from `none` to its resting shadow (`animate-mould`, 700ms, fill backwards): portrait disc at 0ms, its inset ring at 200ms, availability badge at 300ms, Contact at 420ms, Download CV at 490ms, socials from 560ms in 70ms steps. Finished by about 1.3s, once per load. The typewriter starts deleting its first role at 2s; the portrait's waves fade in from 450ms.
- **Typewriter title** (`Typewriter.jsx`, `rolePhrases` in `src/lib/site.js`, `.typewriter` in `globals.css`): the job title types and deletes each role in turn: Software Engineer, Full Stack Developer, Node.js Developer, looping. It starts fully typed on the first role and rests 2s; each key takes 55–125ms, 120ms more after a space, with an 8% chance of a 260ms hesitation, so it reads as a person; deleting runs at 28–54ms a key; the line stays blank 380ms before the next role. A 2px teal caret (`accent-ink`) blinks (1.05s, stepped) while it rests and holds solid while it types or deletes. The line reserves the longest role's width (an invisible copy stacked beneath), so nothing reflows and the centred tablet layout doesn't drift. Screen readers get the three roles once as plain text; the typing is `aria-hidden`. It pauses while hovered, while keyboard focus is in the hero (WCAG 2.2.2), and off screen or in a hidden tab (`data-loop`).
- **Scroll reveal** (`RevealObserver.jsx`, `src/lib/reveal.js`): Projects cards, the About cards and their timeline tiles, and the Skills card and chips (`[data-reveal]`, stagger index `--reveal-i`) rise in once as they enter the viewport (rootMargin −12% at the bottom, threshold 0). Cards rise 20px, fade in by 45% and mould their shadow from none, over 600ms on `cubic-bezier(0.25, 1, 0.5, 1)`, 60ms apart (project cards each rise on their own, at index 0). Tiles (`item`) ride their card's fade (no second fade) and rise 10px, moulding their inset in, over 450ms from 60ms, 40ms apart; chips (`chip`) pop from 85% scale with their card over 380ms, 25ms apart, capped at 12 steps (300ms). Every section's text is legible by about 300ms. The outermost element is watched and reveals everything inside it. Hiding needs `html.reveal-ready`, which an inline script sets before paint only when IntersectionObserver exists and motion is allowed; it comes off if the observer hasn't started within 4s. Without JavaScript, under reduced motion and in print, everything shows. Once the grid is filtered or expanded, its cards stop waiting to be revealed: View Transitions animate those changes.
- **Project card stack** (`CardStack.jsx`, `src/lib/stack.js`, the owner's request, 2026-12-14): the project cards are one column that stacks as you scroll. Each card's slot is `position: sticky`, pinning at `--stack-top + i × --stack-gap` (96px and 14px from 640px; 84px and 10px on phones, just under the navbar) with `z-index: i + 1`, so the next card slides up over it with the scroll, not on a timer, and leaves its top edge showing as a thin rounded outline. A covered card shrinks from its top centre and darkens: 3% scale and 5% black overlay per card on top (1, 0.97, 0.94, 0.91, down to 0.88; overlay up to 15%; the card stays opaque), eased continuously by how far each later card has slid over it, so scrolling back runs it in reverse. The last card stays at full size; once it pins, the whole stack scrolls off with the section, keeping its steps (each slot is padded so every pinned card ends on one line, and the next slot's negative margin cancels the padding, so the list's spacing is unchanged). Every card takes the tallest card's height, so each covers the one below. One passive scroll listener writes `transform` and overlay `opacity` in a frame (no React state), only while the stack is on screen; layout is read on resize only. The stack is on when motion is allowed and there are at least two cards; under reduced motion it is a plain list. In a viewport too short for the whole pinned stack (last pin + card + 16px), the whole stack pins higher by the overflow (the owner's choice, 2026-12-14), so every card pins with its bottom, and buttons, in view, its top under the navbar or above the viewport: you read each card as it scrolls in. Shifted, each pinned card then holds for 30% of the viewport height of scroll before the next card covers it. Tabbing into a covered card scrolls back until it is on top.
- **Project dialog:** lifts in over 420ms: it rises 20px from 97% scale while its drop shadow spreads from tight to full, and opacity lands in the first 40% so the page never shows through. The backdrop fades in over 300ms. It sinks out in 160ms (ease-in, `allow-discrete`; browsers without it close instantly).
- **View Transitions** (`withViewTransition` in `src/lib/motion.js`): the theme switch crossfades the page; "Show all projects" and "Show N more projects" glide cards to their new places. Every old/new fade takes 280ms; only group movement takes 420ms. Cards take a `view-transition-name` only while `html.vt-cards` is set for a grid transition, so they never cover the navbar, which is named `site-nav`. Skill-chip filtering isn't animated: the grid is off screen when it applies.
- **Mobile menu:** the bar grows open (grid rows 0fr to 1fr with a fade, 260ms) so the page eases down with it; the list clips with `overflow: clip` only while it unrolls.
- **Feedback:** controls (`.clay-press`) ease between raised, pressed and pressed-deep over 200ms with `cubic-bezier(0.4, 0, 0.2, 1)`; Send stays pressed while sending; the "Thanks" panel moulds its inset shadow in.
- **Pointer light** (`PointerLight.jsx`, `src/lib/pointer.js`): the cursor, from -1 to 1 from the viewport centre, sets `--lx`/`--ly` on `<html>`, and every shadow offset is scaled by `1 - 0.4 × l` (`--lean`). Pairs lean away from the cursor by up to ±40% but never change sign: a light from the lower right would make raised clay read as sunken. The light follows with a lamp-like lag (0.08 per frame: about 60% of the way in 200ms, settled in about 1s), in steps of 0.05, and its loop stops at rest. While it moves, idle controls follow it without their shadow transition (`--press-transition`); the control being hovered, pressed or just left (`data-press-easing`, until its box-shadow transition ends) keeps easing. It is off for touch, coarse pointers and reduced motion, holds still while scrolling or in a hidden tab, and returns to the default light when the pointer leaves the window.
- **Clay dimple** (`ClayDimples.jsx`): a click leaves a 28px inset dimple (`--shadow-dimple`) at the point of the press. It sinks in over the first 10% of 800ms with the settle curve, then fills back in evenly, widening to 110% and fading. A mouse makes it on press, cancelled by a drag over 4px; a touch makes it on tap. None where the disc would touch ink (letters, icons or pictures, checked at its centre and eight edge points), so pills, whose padding is narrower than the disc, press in without one. None on fields, teal fills, `[data-no-dimple]`, right-clicks, modifier-key clicks, the scrollbar, the dialog backdrop or keyboard activation. A dimple near a surface's edge is clipped to that surface's rounded box (`clipToSurface`), so it never straddles onto other clay. At most 6 at once, drawn in a clipped layer above the page (or inside the open dialog) with pointer events off.
- **Portrait waves** (`.ripples` in `globals.css`, `RIPPLE_COUNT` in `Hero.jsx`): soft waves of light flow out from behind the portrait disc, which never moves, blurs or resizes (its own surface hides everything inside it). Six waves, each a radial gradient (clear inside, a mint-to-teal band toward its rim, fading to nothing at the edge, so there is never a hard border), emerge at the disc's edge and grow to `--ripple-reach` times its size (1.35 on phones, 1.45 from 640px), easing out like a ripple on water. Each is brightest just after it emerges, half as bright by mid-way and gone by 85% of its loop, so the outer edge of the effect dissolves into the clay instead of ending in a mass. They share one 7.2s loop, staggered 1.2s apart from the first frame (negative delays), so the bands cascade and a wave is invisible at both ends of the loop: there is never a reset. Under them a mint haze hugging the disc breathes (6s, alternating); over them a conic band of soft white and mint light, masked to the wave zone, turns once every 24s; the whole group breathes very slightly (scale 0.985 to 1.02) and fades in once the disc has been pressed out (from 450ms). Colours are RGB-channel tokens so each layer sets its own alpha: `--ripple-core` (Teal Glow; #5EC9B8 in dark), `--ripple-mint`, `--ripple-sheen` (white; a pale mint in dark). The disc keeps a steady clay highlight on its upper left (`.clay-glow::before`, `--glow-light` at 0.6, leaning with the pointer light). Only transform and opacity move. The outer waves can reach past the screen edge, so `body` clips horizontal overflow (`overflow-x: clip`). It all pauses off screen and in a hidden tab (`data-loop` on the wrapper).
- **Skill chip lift** (`.clay-lift` in `globals.css`, `SkillChip.jsx`, `liftChip` in `src/lib/ui.js`): the chip's host stays still as the hover target and its face moves, so a chip never slides out from under the pointer. On hover or keyboard focus the face rises 3px, grows to 106% and deepens its shadow (linked: raised to lifted; plain: sunken to raised), over 280ms on the settle curve. A mouse tilts it toward the pointer by up to 10° (`perspective(500px)`, `--rx`/`--ry`); the logo plate (`translateZ(14px)`) and count badge (8px) float above the face, so they shift against it as it tilts. A click on a linked chip dents it (pressed deep, 98%, 120ms). Every chip, linked or plain, takes the hand pointer (the owner's choice, 2026-12-14). Idle faces follow the pointer light without easing their shadow, like `.clay-press`.
- **Clay cursor** (`ClayCursor.jsx`, `src/lib/cursor.js`): for a mouse with motion allowed (`LIGHT_QUERY`), the native pointer hides (`html.clay-cursor`) and the pointer is pressed into the clay. An 8px teal dot with a 2px surface outline sits exactly on it. A 34px ring dented into the clay (`--shadow-cursor-dent`) trails it (0.2 per frame, never more than 44px behind) and stretches along its path in proportion to speed, up to 135% by 83%, like a fingertip dragged through soft clay. Five small dents (`--shadow-dimple`, each 14% smaller) trail the ring, each 0.38 per frame behind the one ahead, fading from 0.7 to 0.15 down the line and fading out as they close up, so a fast sweep reads as a groove closing behind the pointer and a still cursor is only the dot and ring. Over buttons, links and every skill chip the clay cursor fades out (120ms) and the native hand pointer shows, the owner's choice (2026-12-14); it keeps following underneath, so it is in place when the pointer comes back onto clay. A press squeezes the ring to 85%. Over fields, everything fades and the native text cursor shows. It fades out when the pointer leaves the window, rechecks what is under a still pointer when the page scrolls, and stops its loop once everything has caught up. While the project dialog is open the layer lives inside the dialog, which is in the browser's top layer. It is drawn in a layer (z-50) with pointer events off. Touch, coarse pointers and reduced motion keep the native cursor, which also stays if the script never runs.
- **Screenshot pan** (`ProjectCard.jsx`): a mouse over a card's screenshot sets its `object-position` to the pointer's place (600ms settle curve), revealing what the crop hides; leaving eases it back to the top left. The 103% hover zoom (500ms ease-out) stays. Not on the dialog's screenshot.
- **Reduced motion:** nothing moves. The hero shows its finished relief, the dialog (120ms) and menu fade in place, and View Transitions keep their crossfade without movement (`animation-name: none` on groups, never the `animation` shorthand, which would also zero the fades). The card hover zoom and the screenshot pan are off; the pointer light stays at its default; the portrait's waves rest as still rings, closely spaced and fainter outward, over the glow; the job title shows its first role, still, without the caret; nothing waits to be revealed; the project cards are a plain list, not a stack; skill chips change shadow without rising, growing or tilting; the native cursor stays; a dimple appears at full depth and fades over 300ms.

## Components

### Buttons
A press you can feel.
- **Primary (teal pill):** Deep Teal fill, white Label text, raised-accent shadow, at least 44px tall (48px for the form submit), 14px by 20px padding in the hero (28px sides from 640px), 16px sides on project cards. On hover and click it darkens to Pressed Teal and sinks into the pressed-accent shadow. Disabled (sending) stays pressed in: Pressed Teal fill, pressed-accent shadow, 80% opacity and a not-allowed cursor, so the click visibly registered.
- **Secondary (clay pill):** clay fill, Forest Ink Label text, raised shadow, same sizes. It eases into the pressed shadow on hover and the deeper pressed shadow on click. Used for Download CV, Source code, Live site on grid cards (with a teal arrow), Show all projects, Show N more projects and Send another message.
- **Text button:** accent-ink Label text with a trailing chevron, no fill or shadow, 44px tall, underlined on hover. Used for the quieter in-page project action, "See all N features" or "Details", which opens the dialog.
- **Icon circle:** 44px clay circle (48px for the hero socials), Moss icon at rest, raised shadow; on hover the icon turns Forest Ink (hero socials turn accent ink) and the circle presses in. Used for the theme toggle, menu, close, and social links in the hero and footer. Hero socials, footer socials and the theme toggle show a small ink tooltip pill with their name on hover and keyboard focus (above the circle in the footer). Links that open a new tab say so to screen readers.
- All raised controls transition `box-shadow`, `background-color` and `color` over 200ms.

### Navigation
A floating clay bar (20px radius, raised-large shadow) sticky 12 to 16px below the top of the viewport, over a clay band. Links read Projects, About, Skills, Contact. They are 44px pills that sit flat on the bar in Moss and press in on hover; the current section is pressed into the accent (Deep Teal fill, white text, pressed-accent shadow). The current section is the last one whose top has passed a line 30% down the viewport, worked out in one scroll handler, so it holds through the smooth scroll after a nav click. No link is active over the hero, and Contact becomes active at the bottom of the page. Below 640px the links fold into a menu button that opens them as a wrapped row of the same pills plus the CV download. A "Skip to projects" link (teal pill, top left) is the first Tab stop and stays hidden until focused.

### Cards
Section content lives on raised-large slabs at 34px radius. Project cards hold a 16:10 inset screenshot well, a Title, a three-line description, optional stack chips, the Live site and Source code pills and the details text button. The screenshot well is 16:10, but 2:1 from 640 to 1024px, where it sits above the text at full width, so tablet cards stay short enough to stack. Every card puts the well beside the text from 1024px, centred against it, and all take the tallest card's height, so they stack edge to edge (see Motion: project card stack); the featured (first) card adds three feature highlights and the teal Live site. Below 640px the list shows the featured card plus three, then a "Show N more projects" pill, which moves focus to the first card it reveals; hovering the card scales the screenshot to 103% over 500ms (off under reduced motion). The featured image loads with priority. The project dialog is a 34px clay slab opened as a native `<dialog>` over a dark green backdrop (rgb(10 24 20 / 0.55)) and lifted by the dialog drop shadow. It has a sticky clay header row (title and a 44px close circle), a 176px image well (224px from 640px), and focus moves to Close when it opens.

### Inset tiles
Fact tiles (Location as "City, Bangladesh", Timezone) and timeline entries (experience, education) are 16px-radius inset tiles with 16 to 20px padding. Timeline dates are accent-ink Label text with tabular figures. Experience entries lead with the job title, then the company; education leads with the institution. Availability and the email address are shown in the hero and Contact, not as tiles.

### Inputs
Form fields are 14px-radius wells (clay in light, Night Well in dark) with the field shadow, Forest Ink text, Lichen placeholders and 12px by 16px padding. Labels sit above in Label weight, under a Moss note, "All fields are required." The form validates itself: an invalid field gets `aria-invalid` and a Danger Red message beneath it linked with `aria-describedby`, and focus moves to the first invalid field. A send error appears inline beside the submit pill and is announced as an alert, since focus stays on the button. On success the form is replaced by an inset confirmation panel with a 44px Deep Teal check circle, a 1.5rem display-face "Thanks! Your message was sent." that takes focus, a Moss line, and a "Send another message" pill.

### Chips and badges
- **Skill chip:** a pill sunk into the clay (`--shadow-chip-rest`), which rises out of it on hover (see Motion), holding the technology's logo on a 28px logo plate (or a 28px Deep Teal initials circle when no logo exists) and its name in Label weight. Skills sit on one raised slab as a single wrapped row of chips with no group headings: frontend first, then backend, data, and older tools (Sass, Bootstrap) last, each sorted by importance.
- **Linked skill chip:** when a project lists the skill in its stack, the chip becomes a raised 44px pill with a white-on-teal count badge, which lifts higher on hover. It links to the projects and filters the grid, which then shows "Showing N projects built with X" and a "Show all projects" pill. No backend project lists a stack today, so every chip currently renders flat.
- **Stack chip:** a small inset pill in 0.75rem Moss text.
- **Availability badge:** an inset pill with an 8px Deep Teal dot, used in the hero and the contact card.

### Footer
"© YEAR Md. Jamil Hasan · Full Stack Developer" in Moss, with the name in Forest Ink semibold, beside a row of 44px social circles.

### Focus
Every interactive element shows one ring: a 2px solid outline in the focus colour (#0F766E light, #5EC9B8 dark) offset 3px. Shadows never stand in for focus.

## Do's and Don'ts

### Do:
- **Do** fill every element with the surface colour (#DCE6E1 light, #1C2622 dark) and give it depth with a shadow pair.
- **Do** raise only what can be pressed (plus the large slabs); keep non-interactive chips sunk in at rest (plain skill chips may rise only while hovered).
- **Do** use the Control Shadow (#9DB1A7 light, #0D1310 dark) for the lower-right shade of controls, and Sage Shadow for slabs and inset pairs.
- **Do** carry depth (the element's own shadow) in every entrance, and give every animation a reduced-motion path that keeps its crossfade or state change. Pause every decorative loop off screen (`data-loop`).
- **Do** let raised buttons ease into the inset shadow on hover and click over 200ms, and keep the four-layer shadow shape so the transition interpolates.
- **Do** use #0F766E only as a fill with white text, and the accent-ink token (#115E59 light, #5EC9B8 dark) for any teal text.
- **Do** keep placeholders at #54675E or darker so they pass 4.5:1 on the clay.
- **Do** give fields the field shadow and well colour, so they stay visible in dark mode.
- **Do** make every interactive control at least 44px tall, inline text links included.
- **Do** shrink the large shadow to 6px offset and 12px blur below 640px so slabs don't crowd the edges of a narrow screen.
- **Do** show the technology logo on its light plate in skill chips.
- **Do** keep the 2px focus outline in the focus colour on every interactive element.

### Don't:
- **Don't** add borders, hairlines, or tinted or white panel backgrounds to separate content.
- **Don't** set small text in #0F766E on the clay; it is 4.3:1.
- **Don't** introduce a second accent colour or use gradients on surfaces.
- **Don't** rest a button in the inset state, raise a form field, or rest a chip that does nothing in the raised state.
- **Don't** use a plain drop shadow anywhere except the dialog over its dimmed backdrop.
- **Don't** add an accent dot to skill chips; the logo is the marker.
- **Don't** set skill group labels in the display face.
- **Don't** display the phone number, home address, age, nationality or interests, even though the API returns them.
