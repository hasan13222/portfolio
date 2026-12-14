// Sage soft-UI class recipes shared by the components. Tokens live in globals.css.

// clay-press (globals.css): raised controls ease box-shadow, background and colour over 200ms.
// While the pointer light moves, idle controls follow it directly; the control being hovered,
// pressed or just left keeps easing.
const press = "clay-press";

// Raised pill that presses in on hover, and deeper on click.
export const raisedPill = `inline-flex items-center justify-center gap-2 rounded-full font-semibold text-ink shadow-raised ${press} hover:shadow-pressed active:shadow-pressed-deep`;

// Accent pill: raised, then pressed into the accent on hover and click.
export const accentPill = `inline-flex items-center justify-center gap-2 rounded-full bg-accent font-semibold text-white shadow-raised-accent ${press} hover:bg-accent-hover hover:shadow-pressed-accent active:shadow-pressed-accent`;

// Small raised circle for icon buttons (theme toggle, socials, close).
export const raisedCircle = `inline-flex shrink-0 items-center justify-center rounded-full text-muted shadow-raised ${press} hover:text-ink hover:shadow-pressed active:shadow-pressed-deep`;

// Large raised slab for a section's card.
export const card = "rounded-card bg-surface shadow-raised-lg";

// Inset tile or well inside a card.
export const insetTile = "rounded-tile shadow-inset";

// Skill chip that lifts out of the clay on hover (.clay-lift in globals.css). The host is the
// still hover target; the face moves. `linked` rests raised and lifts higher; `plain` rests sunk
// in and rises out.
export const liftChip = {
  host: "clay-lift-host",
  face: "clay-lift inline-flex items-center rounded-full text-sm font-semibold text-ink",
  linked: "clay-lift-linked",
  plain: "clay-lift-plain",
};
