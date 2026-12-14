import {
  FULL_STRETCH_SPEED,
  MAX_GAP,
  MAX_STRETCH,
  RING_EASE,
  clampGap,
  TRAIL_LENGTH,
  TRAIL_SHOW_PX,
  settled,
  step,
  stretchFor,
  trailOpacity,
  trailScale,
} from "@/lib/cursor";

const at = (x, y) => ({ x, y });
const still = (x, y) => ({ ring: at(x, y), trail: Array.from({ length: TRAIL_LENGTH }, () => at(x, y)) });

describe("step", () => {
  it("eases the ring toward the pointer and each dent toward the one ahead", () => {
    const start = still(0, 0);
    const next = step(start, at(40, 0));
    expect(next.ring.x).toBeCloseTo(40 * RING_EASE);
    // Each dent lags further behind than the one ahead of it.
    const xs = next.trail.map((p) => p.x);
    expect(xs[0]).toBeLessThan(next.ring.x);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeLessThan(xs[i - 1]);
    expect(xs.every((x) => x > 0)).toBe(true);
    // Pure: the input is untouched.
    expect(start.ring).toEqual(at(0, 0));
  });

  it("never lets the ring fall more than MAX_GAP behind, and takes a custom ease", () => {
    const far = step(still(0, 0), at(300, 400));
    expect(Math.hypot(300 - far.ring.x, 400 - far.ring.y)).toBeCloseTo(MAX_GAP);
    expect(step(still(0, 0), at(30, 0), 0.5).ring.x).toBeCloseTo(15);
  });

  it("clamps a point onto the gap circle along its line, leaving near points alone", () => {
    expect(clampGap(at(10, 0), at(0, 0), 20)).toEqual(at(10, 0));
    expect(clampGap(at(0, -100), at(0, 0), 20)).toEqual(at(0, -20));
  });

  it("settles on the pointer, after which nothing moves", () => {
    let pos = still(0, 0);
    const target = at(40, -30);
    expect(settled(pos, target)).toBe(false);
    for (let i = 0; i < 200 && !settled(pos, target); i++) pos = step(pos, target);
    expect(settled(pos, target)).toBe(true);
    expect(settled(still(40, -30), target)).toBe(true);
  });
});

describe("stretchFor", () => {
  it("is round at rest", () => {
    expect(stretchFor(0, 0)).toEqual({ angle: 0, sx: 1, sy: 1 });
    expect(stretchFor(0.2, 0.2)).toEqual({ angle: 0, sx: 1, sy: 1 });
  });

  it("stretches along the path in proportion to speed, up to the cap", () => {
    const half = stretchFor(FULL_STRETCH_SPEED / 2, 0);
    expect(half.angle).toBe(0);
    expect(half.sx).toBeCloseTo(1 + MAX_STRETCH / 2, 2);
    expect(half.sy).toBeCloseTo(1 - MAX_STRETCH / 4, 2);

    const fast = stretchFor(0, FULL_STRETCH_SPEED * 3);
    expect(fast.angle).toBe(90);
    expect(fast.sx).toBe(1 + MAX_STRETCH);
    expect(fast.sy).toBeCloseTo(1 - MAX_STRETCH / 2, 1); // rounded to 2 places
  });
});

describe("trail look", () => {
  it("fades further back, and fades out as a dent closes up", () => {
    expect(trailOpacity(0, TRAIL_SHOW_PX)).toBeGreaterThan(trailOpacity(TRAIL_LENGTH - 1, TRAIL_SHOW_PX));
    expect(trailOpacity(0, TRAIL_SHOW_PX * 4)).toBe(trailOpacity(0, TRAIL_SHOW_PX));
    expect(trailOpacity(0, TRAIL_SHOW_PX / 2)).toBeCloseTo(trailOpacity(0, TRAIL_SHOW_PX) / 2, 2);
    expect(trailOpacity(2, 0)).toBe(0);
  });

  it("gets smaller further back", () => {
    expect(trailScale(0)).toBe(1);
    expect(trailScale(TRAIL_LENGTH - 1)).toBeLessThan(trailScale(1));
    expect(trailScale(TRAIL_LENGTH - 1)).toBeGreaterThan(0);
  });
});
