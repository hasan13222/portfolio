// Pure helpers for the clay cursor (src/components/ClayCursor.jsx). The cursor is a teal dot on
// the pointer, a ring dented into the clay that trails it, and a short trail of small dents behind
// the ring, which close up into it when the pointer stops.

// How many small dents trail the ring.
export const TRAIL_LENGTH = 5;
// Per-frame easing: the ring lags the pointer a little; each trail dent lags the one before it.
export const RING_EASE = 0.2;
// The ring never trails the pointer by more than this (px), so it always reads as attached.
export const MAX_GAP = 44;
export const TRAIL_EASE = 0.38;
// The most the ring stretches along its path (1 + MAX_STRETCH), and the speed in px per frame at
// which it gets there.
export const MAX_STRETCH = 0.35;
export const FULL_STRETCH_SPEED = 70;
// How far (px) a trail dent must be from the one ahead of it to show at full strength.
export const TRAIL_SHOW_PX = 10;

const ease = (from, to, factor) => from + (to - from) * factor;
const round = (n) => Math.round(n * 100) / 100;

// One frame: the ring eases toward the pointer (never more than MAX_GAP behind it), and each trail dent toward the one ahead of it
// (the first toward the ring). Returns new positions; the inputs are left untouched.
export function step({ ring, trail }, target, factor = RING_EASE) {
  const next = clampGap({ x: ease(ring.x, target.x, factor), y: ease(ring.y, target.y, factor) }, target);
  let lead = next;
  const nextTrail = trail.map((dent) => {
    const moved = { x: ease(dent.x, lead.x, TRAIL_EASE), y: ease(dent.y, lead.y, TRAIL_EASE) };
    lead = moved;
    return moved;
  });
  return { ring: next, trail: nextTrail };
}

// Pulls a point to within MAX_GAP of the target, along the line between them.
export function clampGap(point, target, max = MAX_GAP) {
  const dx = point.x - target.x;
  const dy = point.y - target.y;
  const gap = Math.hypot(dx, dy);
  if (gap <= max) return point;
  return { x: target.x + (dx / gap) * max, y: target.y + (dy / gap) * max };
}

// Whether the ring and every trail dent have caught up with the pointer, so the loop can stop.
export function settled({ ring, trail }, target, epsilon = 0.1) {
  return [ring, ...trail].every((p) => Math.abs(p.x - target.x) < epsilon && Math.abs(p.y - target.y) < epsilon);
}

// How the ring stretches for a movement of (dx, dy) px in one frame: longer along its path and
// thinner across it, like a fingertip dragged through soft clay. Round at rest.
export function stretchFor(dx, dy) {
  const speed = Math.hypot(dx, dy);
  if (speed < 0.5) return { angle: 0, sx: 1, sy: 1 };
  const v = Math.min(speed / FULL_STRETCH_SPEED, 1) * MAX_STRETCH;
  return { angle: round((Math.atan2(dy, dx) * 180) / Math.PI), sx: round(1 + v), sy: round(1 - v / 2) };
}

// A trail dent's opacity: fainter further back, and fading out as it closes up on the dent ahead,
// so a still cursor shows no trail.
export function trailOpacity(index, gap) {
  const base = 0.7 - (index * 0.55) / (TRAIL_LENGTH - 1);
  return round(base * Math.min(gap / TRAIL_SHOW_PX, 1));
}

// A trail dent's size: each one a little smaller than the one ahead.
export function trailScale(index) {
  return round(1 - index * 0.14);
}
