import { STACK, coverProgress, stackDwell, stackFrame, stackShift, stickyTop, uncoverScrollY } from "@/lib/stack";

describe("stickyTop", () => {
  it("pins each card a gap lower than the one before", () => {
    expect([0, 1, 2].map((i) => stickyTop(i, 96, 14))).toEqual([96, 110, 124]);
  });
});

describe("coverProgress", () => {
  // Card 1 pins at 110; card 0 is pinned at 96 and 300 tall, so card 1 starts covering at 396.
  it.each([
    [600, 0], // still below card 0
    [396, 0], // just touching its bottom edge
    [253, 0.5],
    [110, 1], // pinned
    [50, 1], // pushed past its pin as the section leaves
  ])("is %p at a top of %p", (cardTop, expected) => {
    expect(coverProgress(cardTop, 96, 110, 300)).toBeCloseTo(expected);
  });

  it("jumps straight from 0 to 1 when the card is no taller than the gap", () => {
    expect(coverProgress(111, 96, 110, 10)).toBe(0);
    expect(coverProgress(110, 96, 110, 10)).toBe(1);
  });
});

describe("stackFrame", () => {
  it("keeps every card full size and undimmed before any is covered", () => {
    const frame = stackFrame([96, 500, 900], 96, 14, 300);
    expect(frame).toEqual([0, 1, 2].map(() => ({ depth: 0, scale: 1, dim: 0 })));
  });

  it("shrinks and darkens a card by how far the cards after it have covered it", () => {
    // Card 1 pinned (covers card 0 fully), card 2 halfway over card 1.
    const [first, second, last] = stackFrame([96, 110, 267], 96, 14, 300);
    expect(first.depth).toBeCloseTo(1.5);
    expect(first.scale).toBeCloseTo(1 - 1.5 * STACK.scaleStep);
    expect(first.dim).toBeCloseTo(1.5 * STACK.dimStep);
    expect(second.depth).toBeCloseTo(0.5);
    expect(second.scale).toBeCloseTo(0.985);
    expect(last).toEqual({ depth: 0, scale: 1, dim: 0 });
  });

  it("steps 1, 0.97, 0.94, 0.91 back through the stack, and stops at the minimum", () => {
    const tops = [0, 1, 2, 3, 4, 5, 6].map((i) => stickyTop(i, 96, 14)); // all pinned
    const frame = stackFrame(tops, 96, 14, 300);
    expect(frame.map((f) => f.scale)).toEqual([STACK.minScale, STACK.minScale, STACK.minScale, 0.91, 0.94, 0.97, 1].map(expect.closeTo));
    expect(frame[0].dim).toBe(STACK.maxDim);
    expect(frame[6].dim).toBe(0);
  });

  it("handles an empty list", () => {
    expect(stackFrame([], 96, 14, 300)).toEqual([]);
  });
});

describe("stackShift", () => {
  it("is 0 while the last card's pin plus a card and the margin fits the viewport", () => {
    // Last of 3 pins at 124; 124 + 300 + 16 = 440.
    expect(stackShift(3, 300, 96, 14, 440)).toBe(0);
    expect(stackShift(3, 300, 96, 14, 900)).toBe(0);
  });

  it("is the overflow otherwise, so the last card pins with its bottom at viewport bottom - margin", () => {
    expect(stackShift(3, 300, 96, 14, 400)).toBe(40);
    // A card taller than the viewport pins above it.
    const shift = stackShift(7, 501, 96, 14, 304);
    expect(stickyTop(6, 96 - shift, 14) + 501).toBe(304 - STACK.margin);
  });
});

describe("stackDwell", () => {
  it("pauses between cards only while the stack is shifted", () => {
    expect(stackDwell(0, 800)).toBe(0);
    expect(stackDwell(40, 300)).toBe(Math.round(300 * STACK.dwell));
  });
});

describe("uncoverScrollY", () => {
  it("scrolls so the next card's top sits at the card's bottom", () => {
    expect(uncoverScrollY(1500, 96, 300)).toBe(1104);
  });
});
