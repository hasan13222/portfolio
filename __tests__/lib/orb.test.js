import { canvasSize, LEAN_RADIUS, leanToward } from "@/lib/orb";

describe("leanToward", () => {
  it("does not lean for a pointer outside the field, on its edge, or that is not a number", () => {
    expect(leanToward(500, 500, 0, 0)).toEqual({ x: 0, y: 0 });
    expect(leanToward(LEAN_RADIUS, 0, 0, 0)).toEqual({ x: 0, y: 0 });
    expect(leanToward(NaN, 0, 0, 0)).toEqual({ x: 0, y: 0 });
  });

  it("leans toward the pointer, with y pointing up", () => {
    expect(leanToward(60, 0, 0, 0).x).toBeGreaterThan(0);
    expect(leanToward(0, -60, 0, 0).y).toBeGreaterThan(0);
  });

  it("is strongest halfway out, at 1, and fades to nothing at the centre and the edge", () => {
    expect(leanToward(LEAN_RADIUS / 2, 0, 0, 0).x).toBeCloseTo(1);
    expect(leanToward(LEAN_RADIUS * 0.99, 0, 0, 0).x).toBeLessThan(0.05);
    expect(leanToward(1, 0, 0, 0).x).toBeLessThan(0.05);
  });
});

describe("canvasSize", () => {
  it("draws at 2 to 3 device pixels per CSS pixel", () => {
    expect(canvasSize(56, 1)).toBe(112);
    expect(canvasSize(56, undefined)).toBe(112);
    expect(canvasSize(56, 2.5)).toBe(140);
    expect(canvasSize(56, 4)).toBe(168);
  });
});
