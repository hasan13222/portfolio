import { MAGNET_MAX, MAGNET_RADIUS, magnetOffset } from "@/lib/orb";

describe("magnetOffset", () => {
  it("does not pull from outside the field or exactly on its edge", () => {
    expect(magnetOffset(500, 500, 0, 0)).toEqual({ x: 0, y: 0, near: 0 });
    expect(magnetOffset(MAGNET_RADIUS, 0, 0, 0)).toEqual({ x: 0, y: 0, near: 0 });
  });

  it("leans toward the pointer, stronger as it comes in", () => {
    const far = magnetOffset(120, 0, 0, 0);
    const mid = magnetOffset(60, 0, 0, 0);
    expect(far.x).toBeGreaterThan(0);
    expect(far.y).toBe(0);
    expect(mid.near).toBeGreaterThan(far.near);
    expect(magnetOffset(0, -60, 0, 0).y).toBeLessThan(0);
  });

  it("rests on the centre and reports full nearness there", () => {
    expect(magnetOffset(10, 10, 10, 10)).toEqual({ x: 0, y: 0, near: 1 });
  });

  it("never travels further than the cap", () => {
    const { x, y } = magnetOffset(100, 100, 0, 0, { radius: 1000, pull: 1 });
    expect(Math.hypot(x, y)).toBeCloseTo(MAGNET_MAX);
    expect(x).toBeCloseTo(y);
  });

  it("ignores a pointer position that is not a number", () => {
    expect(magnetOffset(NaN, 0, 0, 0)).toEqual({ x: 0, y: 0, near: 0 });
  });
});
