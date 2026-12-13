// Sage soft-UI class recipes shared by the components. Tokens live in globals.css.

const press = "transition-[box-shadow,background-color,color] duration-200";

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
