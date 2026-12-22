// Pure maths for the chat orb's magnetic pull (src/components/ChatOrb.jsx). Within MAGNET_RADIUS
// of the orb's centre the orb leans toward the pointer: the pull grows as the pointer comes in
// and fades back to nothing at the edge, so the orb never jumps when the pointer crosses it.

export const MAGNET_RADIUS = 150; // px from the orb's centre where the pull starts
export const MAGNET_PULL = 0.4; // share of the pointer's offset the orb follows, at full strength
export const MAGNET_MAX = 14; // px the orb may travel from home

// Where the orb leans for a pointer at (px, py) and an orb centred at (cx, cy): an offset in px,
// capped at `max`, and `near`, from 0 at the edge of the field to 1 on the centre, which the glow
// uses to brighten as the pointer closes in.
export function magnetOffset(px, py, cx, cy, { radius = MAGNET_RADIUS, pull = MAGNET_PULL, max = MAGNET_MAX } = {}) {
  const dx = px - cx;
  const dy = py - cy;
  const distance = Math.hypot(dx, dy);
  if (!(distance < radius)) return { x: 0, y: 0, near: 0 };

  const near = 1 - distance / radius;
  let x = dx * pull * near;
  let y = dy * pull * near;
  const length = Math.hypot(x, y);
  if (length > max) {
    x = (x / length) * max;
    y = (y / length) * max;
  }
  return { x, y, near };
}
