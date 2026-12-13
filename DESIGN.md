---
name: Jamil — Full Stack Web Developer
description: A one-page portfolio where finished, working apps are laid out for inspection.
colors:
  signal-indigo: "#4f46e5"
  signal-indigo-deep: "#4338ca"
  signal-indigo-bright: "#6366f1"
  signal-indigo-glow: "#818cf8"
  signal-indigo-wash: "#e0e7ff"
  signal-indigo-night: "#312e81"
  paper: "#ffffff"
  bench-black: "#09090b"
  bench-panel: "#18181b"
  ink: "#18181b"
  ink-inverse: "#f4f4f5"
  graphite: "#52525b"
  graphite-light: "#a1a1aa"
  pencil: "#71717a"
  rule: "#e4e4e7"
  rule-strong: "#d4d4d8"
  rule-dark: "#27272a"
  rule-dark-strong: "#3f3f46"
  surface-tint: "#f4f4f5"
  success: "#059669"
  error: "#dc2626"
typography:
  display:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.55
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  body-small:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.625
  meta:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: "0.025em"
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  6: "24px"
  8: "32px"
  10: "40px"
  12: "48px"
  16: "64px"
  20: "80px"
components:
  button-primary:
    backgroundColor: "{colors.signal-indigo}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.signal-indigo-deep}"
  button-text:
    backgroundColor: "transparent"
    textColor: "{colors.graphite}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "12px 24px"
  button-solid-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
  link-pill:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
  icon-button-social:
    backgroundColor: "transparent"
    textColor: "{colors.graphite}"
    rounded: "{rounded.full}"
    padding: "12px"
  skill-tile:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "16px"
  project-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "24px"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "10px 16px"
  nav-bar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.graphite}"
    height: "64px"
  dialog:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "32px"
---

# Design System: Jamil — Full Stack Web Developer

## Overview

**Creative North Star: "The Workbench"**

The site is a tidy workbench where finished, working apps are laid out for inspection. Surfaces stay calm and honest: plain paper white in light mode and bench black in dark mode, divided by thin rules instead of decoration. Whatever sits on the bench (a project screenshot, a timeline entry, a skill) is the subject, and the chrome around it recedes. The workbench idea follows from the product's claim that Jamil ships complete apps. Visitors are meant to pick up each piece, open its details, and follow it to the live site or the source code.

One accent colour does all the signalling. Signal Indigo marks where to go next: the primary buttons, the Contact pill in the nav, the email link, feature bullets and the timeline dots. Everything else is a ramp of neutral greys, so the accent never competes with itself. Type is one family, Inter, at a small set of sizes with tight tracking on headings, which reads as competent and unfussy.

Depth today is mostly flat, with structure carried by one-pixel borders and a shadow that appears only when you hover over a project card. The confirmed direction is **softly layered**. Future work may give cards and dialogs gentle resting shadows, as long as borders still define the structure.

**Key Characteristics:**
- One sans family (Inter) throughout, with tight tracking on headings.
- A single accent (Signal Indigo) on neutral zinc greys.
- Thin rules (1px) define every container. There are no filled panels on the page background.
- Pills for actions, and rounded rectangles for content containers.
- Full light and dark parity: every colour has a dark-mode counterpart.
- Narrow centred column (1024px) with generous vertical rhythm (80px between sections).
- The work comes first: projects follow the hero, and the first one is featured.

## Colors

The palette is neutral zinc greys plus one accent, Signal Indigo, with green and red reserved for form feedback.

### Primary
- **Signal Indigo** (#4f46e5): the main calls to action ("Contact me", "Send message" and the nav's Contact pill), the role subtitle and the email link in light mode.
- **Signal Indigo Deep** (#4338ca): hover state of primary buttons.
- **Signal Indigo Bright** (#6366f1): timeline dots, the dot after the wordmark, focus rings, and focused input borders.
- **Signal Indigo Glow** (#818cf8): accent text in dark mode (subtitle, email link), where #4f46e5 would be too dark.
- **Signal Indigo Wash** (#e0e7ff): the ring around the portrait, the skill initials badge and text selection in light mode. The availability badge in Contact uses the palette's lightest step (#eef2ff).
- **Signal Indigo Night** (#312e81): the same wash in dark mode, at 40% opacity.

### Neutral
- **Paper** (#ffffff): page background in light mode, and the dialog surface.
- **Bench Black** (#09090b): page background in dark mode.
- **Bench Panel** (#18181b): dialog surface in dark mode. As **Ink** (same value), it is body text in light mode and the fill of the dark "Details" button.
- **Ink Inverse** (#f4f4f5): body text in dark mode, and the fill of the inverted "Details" button.
- **Graphite** (#52525b): secondary text in light mode (descriptions, nav links). **Graphite Light** (#a1a1aa) is its dark-mode counterpart.
- **Pencil** (#71717a): tertiary text and placeholders in light mode: dates, fact labels, skill-group labels, the footer and load errors. In dark mode the same roles step up to Graphite Light (#a1a1aa), because Pencil on Bench Black fails 4.5:1.
- **Rule** (#e4e4e7) and **Rule Strong** (#d4d4d8): borders in light mode, for cards and tiles and for inputs and outline buttons respectively. **Rule Dark** (#27272a) and **Rule Dark Strong** (#3f3f46) are the dark-mode pairs.
- **Surface Tint** (#f4f4f5): the placeholder behind project screenshots, stack chips, and the hover background of icon buttons.

### Feedback
- **Success** (#059669; #34d399 in dark mode): the "message sent" confirmation.
- **Error** (#dc2626; #f87171 in dark mode): the "couldn't send" message.

### Named Rules
**The One Signal Rule.** Indigo is the only chromatic colour outside form feedback, including status such as availability. If a screen needs a second hue to make sense, the hierarchy is wrong.

**The Dark Twin Rule.** Every colour ships with a `dark:` counterpart. A colour with no dark-mode value is a bug.

**The Swap-in-One-Place Rule.** The accent is the `accent` palette in `tailwind.config.js` (an alias for Tailwind's indigo). Always reference `accent-*`, never `indigo-*`, so the whole site can be recoloured in one line.

## Typography

**Font:** Inter, loaded with `next/font` as `--font-sans`, falling back to `system-ui, sans-serif`. It is neutral and highly legible, so it lets screenshots and project names carry the personality.

### Hierarchy
- **Display** (700, 2.25rem on mobile and 3rem from 640px, line height 1, tracking −0.025em): the hero name only.
- **Headline** (600, 1.875rem, tracking −0.025em): section titles such as "Selected projects".
- **Title** (600, 1.125rem): project names, timeline headings and the wordmark. The featured project and dialog titles step up to 1.5rem and 1.25rem.
- **Body** (400, 1rem, line height 1.625): descriptions, in Graphite. Hero and about copy are capped at about 36rem (`max-w-xl`).
- **Body small** (400, 0.875rem, line height 1.625): card descriptions, clamped to three lines, and dialog copy.
- **Meta** (400, 0.75rem, uppercase, tracking 0.025em, Pencil): timeline date ranges.
- **Label** (500, 0.875rem): buttons, form labels and nav links.

**The Bare Headline Rule.** A section opens with its headline alone (the `Section` component). Never put a small label, kicker or eyebrow above a heading.

**The Clean Wrap Rule.** Headings use balanced wrapping and running text uses pretty wrapping (set globally in `globals.css`), so no heading ends on a stub and no paragraph ends on one word.

## Layout

- **Container:** centred, at most 1024px wide (`max-w-5xl`), with 24px side padding. The nav and footer use the same width, so their edges line up with the content.
- **Section order:** Hero, Projects, About (titled "Experience and background"), Skills, Contact. The work comes straight after the hero.
- **Vertical rhythm:** sections are padded 80px top and bottom. Content starts 40px below the section title. In About, blocks are spaced 64px apart.
- **Hero:** content height, not full screen (96px top padding from 768px), so the first project shows in the first screen on desktop. The text sits beside the portrait from 768px up and stacks above it on narrow screens, where it is centred. A proof line ("N apps shipped and live", counted from projects with a live link) links down to the work.
- **Grids:** About and Contact use a 5-column grid split 3/2 or 2/3 from 768px. Projects use 2 columns from 640px with 32px gaps; the first project spans both. Skills are stacked groups (Frontend, Backend, Data, Other) whose tiles wrap at their natural width with 12px gaps.
- **Breakpoints:** Tailwind defaults: 640px, 768px and 1024px.
- **Anchors:** each section has a 5rem scroll margin so the sticky nav never covers its heading. Scrolling is smooth.

## Elevation & Depth

Structure is carried by one-pixel borders and tonal shifts. Shadows are soft and supporting: a faint resting shadow on project cards, a lift on hover, and a deep shadow under the open dialog.

**Shadow Vocabulary:**
- **Card rest** (`0 1px 2px 0 rgb(0 0 0 / 0.03)`): a barely-there resting shadow on project cards, always with the border.
- **Card lift on hover** (`0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`; in dark mode the shadow is black at 40%): appears on project cards when hovered.
- **Dialog** (`0 25px 50px -12px rgb(0 0 0 / 0.25)`): the open project dialog.
- **Dialog backdrop** (black at 60% with a 4px blur): sits behind the open project dialog.
- **Glass nav** (paper or bench black at 80% opacity with a backdrop blur): the sticky header, separated from the page by a translucent rule.

**The Soft Layer Rule.** The confirmed direction is softly layered. Future work may give cards and dialogs gentle resting shadows (low, diffuse, neutral black at 10% opacity or less), but always alongside the border, never instead of it. A heavy or coloured shadow breaks the workbench calm.

## Shapes

- **Pills** (fully rounded): every button and link pill, the social icon buttons, the portrait (a circle with a 4px Signal Indigo Wash ring) and the theme toggle.
- **Large rounded rectangles** (16px): project cards and the dialog. Screenshots are clipped inside the card at 16:9 and anchored to the top.
- **Medium rounded rectangles** (12px): skill tiles.
- **Small rounded rectangles** (8px and 6px): form fields and the initials badge at 8px; nav links and the mobile menu button at 6px.
- **Borders:** always 1px, in Rule or Rule Dark. The timeline is a 1px left rule with 10px Signal Indigo Bright dots on it.

## Components

### Buttons
Confident pills that say what they do.
- **Primary** (Signal Indigo fill, white label, 12px × 24px padding, fully rounded): "Contact me" and "Send message". Hover deepens to Signal Indigo Deep. Focus shows a 2px Signal Indigo Bright outline offset by 2px. When disabled it drops to 60% opacity, and the label changes to "Sending…".
- **Outline** (transparent, 1px Rule Strong border, same size): "Download CV". On hover the border darkens to Ink (Rule Dark Strong turning to Rule Strong in dark mode).
- **Solid ink** (Ink fill with a white label, inverted to Ink Inverse with Ink text in dark mode, 8px × 16px padding, with an icon): "Live site", the main action on every project. Hover lightens it one step.
- **Link pill** (1px Rule Strong border, icon plus label, 8px × 16px padding): "Source code". On hover, both the border and the text turn Signal Indigo.
- **Text button** (Graphite, underlined with a 4px offset, 8px × 16px hit area): "All N features" (or "Details"), which opens the project dialog. Its accessible name adds the project name.

### Social icon buttons
Circular, 12px padding, a 16px icon, and a 1px Rule border in Graphite. On hover the border turns Signal Indigo Bright and the icon Signal Indigo. Each one has an `aria-label`.

### Navigation
A sticky glass bar 64px tall, with the wordmark "Jamil" plus a Signal Indigo Bright dot. Links (Projects, About, Skills) are Graphite and turn Ink on hover; the section in view is marked Ink and medium weight, with `aria-current="location"`. Contact is a small Signal Indigo pill, followed by a "CV" download link and the theme toggle. Under 640px the links collapse into a menu button; the menu takes focus on open, closes on Esc (returning focus to the button), on an outside tap, or when a link is chosen, and includes "Download CV (PDF)".

### Section header
A headline alone, with content starting 40px below. Load failures use `LoadError`: one calm sentence in Pencil, never an alarm.

### Skill tile
A 36px icon (or an initials badge in Signal Indigo Wash) and the skill's display name in medium weight, inside a 1px-bordered tile rounded to 12px that sizes to its content. Tiles sit under a small group label (Frontend, Backend, Data, Other). They are not interactive, so they have no hover state. Display names and groups come from `src/lib/skills.js`, which corrects the backend's casing.

### Project card (signature component)
The centrepiece of the workbench.
- **Anatomy:** a 16:9 screenshot on a Surface Tint placeholder, then 24px of padding around the title, a three-line description, optional stack chips, and the actions: "Live site" (solid ink), "Source code" (link pill) and "All N features" (text button).
- **Featured card:** the first project spans the full grid width. From 768px the screenshot takes the left 60% and the text column gets 32px padding, a 1.5rem title, the full description and up to four feature highlights with indigo bullets.
- **Container:** a 1px Rule border, rounded to 16px, with a faint resting shadow and its content clipped.
- **Hover:** the card gains its hover shadow, and the screenshot slowly zooms to 103% over 500ms with an ease-out (off under reduced motion).
- **Details dialog:** a native `<dialog>` labelled by the project title, up to 44rem wide and rounded to 16px. It opens with the screenshot full-bleed, then 32px padding (24px on mobile) around the title, a close button, the description, optional stack chips, the "Live site" and "Source code" actions, and the full feature list with indigo bullets. It scrolls past 85% of the viewport height. Clicking the backdrop or pressing Esc closes it, and page scroll is locked while it is open.
- **Stack chips:** shown only when the backend sends a `stack` (array or comma-separated string): Surface Tint pills, 12px medium text.

### Inputs
Full width, transparent, with a 1px Rule Strong border, rounded to 8px, and 10px × 16px padding. Labels sit above the field in the label style. On focus the border turns Signal Indigo Bright and a 2px ring appears in the same colour at 20%. Placeholders are Pencil (Graphite Light in dark mode). Feedback appears inline next to the submit button, in a `role="status"` region; the error keeps the visitor's text and offers the email address as a fallback.

### Availability badge
In Contact, when the backend says freelance is "Available": a small pill in the accent palette's lightest step with a Signal Indigo Bright dot and "Available for freelance projects". It never appears for any other value.

### Timeline
A vertical 1px rule. Entries are sorted newest first. Each has a 10px Signal Indigo Bright dot, a meta-style date range with tabular numerals ("Present" for ongoing entries), a medium-weight heading and a Graphite subtitle.

## Do's and Don'ts

### Do:
- **Do** let the work lead: screenshots, project names and live links are the loudest things on the page.
- **Do** use Signal Indigo (`accent-600`, and `accent-400` in dark mode) for exactly one job: showing where to act or look next.
- **Do** keep the projects directly after the hero, with the first one featured full width.
- **Do** rely on the global Signal Indigo Bright focus ring (`:focus-visible` in `globals.css`); don't override it per component.
- **Do** give every colour a `dark:` counterpart.
- **Do** outline containers with 1px Rule borders, and pair any future resting shadow with that border.
- **Do** use pills (fully rounded) for actions and 12px or 16px rounded rectangles for content containers.
- **Do** open every section with a bare headline from `Section`.
- **Do** keep transitions short (150ms, Tailwind's default easing). Reserve the slow 500ms move for the screenshot zoom, and switch it off under reduced motion.
- **Do** design every section so it still reads well when its API data is missing.

### Don't:
- **Don't** add a second accent hue or use raw `indigo-*` classes. Go through `accent-*`.
- **Don't** fill panels with colour on the page background. Structure comes from rules and white space.
- **Don't** use heavy, coloured or stacked shadows.
- **Don't** introduce a second typeface or decorative display type.
- **Don't** use square-cornered buttons or mix pill and rectangular actions in one group.
- **Don't** put a label, kicker or eyebrow above a heading.
- **Don't** give non-interactive elements hover effects.
- **Don't** publish a phone number, street or village address, age or nationality (see PRODUCT.md).
- **Don't** write component CSS files. Use Tailwind utilities only.
