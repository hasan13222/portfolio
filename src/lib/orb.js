// Pure maths for the chat orb (src/components/ChatOrb.jsx). The orb itself never moves: within
// LEAN_RADIUS of its centre the energy inside the glass leans toward the pointer. The lean is
// nothing at the edge of the field and on the centre, and strongest halfway between, so it never
// jumps when the pointer crosses either.

export const LEAN_RADIUS = 150; // px from the orb's centre where the lean starts

// The canvas is drawn at 2 to 3 device pixels per CSS pixel: enough to keep hairlines clean on a
// standard screen, without the cost of a very dense phone screen.
export const canvasSize = (cssSize, dpr) => Math.round(cssSize * Math.min(3, Math.max(2, dpr || 1)));

// How far the insides lean for a pointer at (px, py) and an orb centred at (cx, cy): x and y from
// -1 to 1, with y pointing up as it does in WebGL.
export function leanToward(px, py, cx, cy, radius = LEAN_RADIUS) {
  const dx = (px - cx) / radius;
  const dy = (cy - py) / radius;
  const distance = Math.hypot(dx, dy);
  if (!(distance < 1)) return { x: 0, y: 0 };
  const strength = 4 * (1 - distance);
  return { x: dx * strength, y: dy * strength };
}
