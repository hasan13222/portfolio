// Pure helpers for the pointer light (src/components/PointerLight.jsx). The cursor is the lamp:
// its position, from -1 to 1 on each axis with 0 at the viewport centre, becomes --lx/--ly, and
// globals.css leans every shadow pair away from it.

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Where the light is for a pointer at (x, y) in a w × h viewport, from -1 to 1 on each axis.
export function lightFromPointer(x, y, width, height) {
  if (!width || !height) return { x: 0, y: 0 };
  return {
    x: clamp((x / width) * 2 - 1, -1, 1),
    y: clamp((y / height) * 2 - 1, -1, 1),
  };
}

// One frame of easing toward the target. A factor of 0.08 per frame gives the lamp-like lag
// of about 0.6s at 60fps.
export function easeToward(current, target, factor = 0.08) {
  return current + (target - current) * factor;
}

// Rounds to a step, so tiny movements don't restyle the page. Returns 0, not -0.
export function quantize(value, step = 0.02) {
  const rounded = Math.round(value / step) * step;
  return Math.abs(rounded) < step / 2 ? 0 : Number(rounded.toFixed(4));
}

// Whether the light has caught up with its target closely enough to stop the loop.
export function hasSettled(current, target, epsilon = 0.005) {
  return Math.abs(target.x - current.x) < epsilon && Math.abs(target.y - current.y) < epsilon;
}

// The light runs only for a precise pointer that can hover (a mouse or trackpad, not a phone),
// and never under reduced motion.
export const LIGHT_QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

// Fields where the visitor types: the native text cursor stays there (see ClayCursor.jsx).
const FIELD = "input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=reset]), textarea, select, [contenteditable]:not([contenteditable=false])";
// What a click acts on. Plain skill chips are spans, so they don't count: they do nothing.
const INTERACTIVE = "a[href], button, input, summary, label, [role=button], .clay-press";

export function isField(el) {
  return el instanceof Element && Boolean(el.closest(FIELD));
}

// Whether the pointer over `el` is over something it can click. Fields are not: they get the
// text cursor instead.
export function isInteractive(el) {
  return el instanceof Element && !isField(el) && Boolean(el.closest(INTERACTIVE));
}

// Where the native hand pointer shows instead of the clay cursor: anything clickable, and every
// skill chip (.clay-lift-host), linked or not.
export function wantsHand(el) {
  return isInteractive(el) || (el instanceof Element && !isField(el) && Boolean(el.closest(".clay-lift-host")));
}
