import { LIGHT_QUERY, easeToward, hasSettled, isField, isInteractive, lightFromPointer, wantsHand, quantize } from "@/lib/pointer";

describe("lightFromPointer", () => {
  it("puts the centre of the viewport at 0 and the corners at ±1", () => {
    expect(lightFromPointer(500, 400, 1000, 800)).toEqual({ x: 0, y: 0 });
    expect(lightFromPointer(0, 0, 1000, 800)).toEqual({ x: -1, y: -1 });
    expect(lightFromPointer(1000, 800, 1000, 800)).toEqual({ x: 1, y: 1 });
  });

  it("clamps a pointer outside the viewport", () => {
    expect(lightFromPointer(-50, 2000, 1000, 800)).toEqual({ x: -1, y: 1 });
  });

  it("returns the default light for an empty viewport", () => {
    expect(lightFromPointer(10, 10, 0, 0)).toEqual({ x: 0, y: 0 });
  });
});

describe("easeToward", () => {
  it("moves a fraction of the way to the target each frame", () => {
    expect(easeToward(0, 1)).toBeCloseTo(0.08);
    expect(easeToward(0, 1, 0.5)).toBe(0.5);
  });
});

describe("quantize", () => {
  it("rounds to the step", () => {
    expect(quantize(0.37)).toBe(0.38);
    expect(quantize(0.37, 0.05)).toBe(0.35);
  });

  it("returns 0 rather than -0 near zero", () => {
    expect(Object.is(quantize(-0.004), 0)).toBe(true);
  });
});

describe("hasSettled", () => {
  it("is true only when both axes are within the tolerance", () => {
    expect(hasSettled({ x: 0.5, y: 0.5 }, { x: 0.501, y: 0.499 })).toBe(true);
    expect(hasSettled({ x: 0.5, y: 0.4 }, { x: 0.5, y: 0.5 })).toBe(false);
  });
});

it("asks for a hovering, precise pointer and no reduced motion", () => {
  expect(LIGHT_QUERY).toMatch(/hover: hover/);
  expect(LIGHT_QUERY).toMatch(/pointer: fine/);
  expect(LIGHT_QUERY).toMatch(/prefers-reduced-motion: no-preference/);
});

describe("isField and isInteractive", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <a href="#x" id="link"><span id="inner">Go</span></a>
      <button id="btn">B</button>
      <span class="clay-press" id="press">P</span>
      <span id="chip">Plain chip</span>
      <input id="text" />
      <input type="checkbox" id="check" />
      <textarea id="area"></textarea>
      <div contenteditable="true" id="edit"><b id="bold">x</b></div>
      <a id="nohref">anchor</a>`;
  });
  const $ = (id) => document.getElementById(id);

  it("finds links, buttons and clay controls, including their children", () => {
    for (const id of ["link", "inner", "btn", "press", "check"]) expect(isInteractive($(id))).toBe(true);
  });

  it("does not count plain text, anchors without href or non-elements", () => {
    expect(isInteractive($("chip"))).toBe(false);
    expect(isInteractive($("nohref"))).toBe(false);
    expect(isInteractive(null)).toBe(false);
    expect(isInteractive(document.createTextNode("t"))).toBe(false);
  });

  it("treats text fields as fields, not as clickable controls", () => {
    for (const id of ["text", "area", "edit", "bold"]) {
      expect(isField($(id))).toBe(true);
      expect(isInteractive($(id))).toBe(false);
    }
    expect(isField($("check"))).toBe(false);
    expect(isField(null)).toBe(false);
  });
});

describe("wantsHand", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <a href="#x" id="link">Go</a>
      <span class="clay-lift-host"><span id="chip">React</span></span>
      <p id="text">plain</p>
      <input id="field" />`;
  });
  const $ = (id) => document.getElementById(id);

  it("shows the hand over clickable things and every skill chip", () => {
    expect(wantsHand($("link"))).toBe(true);
    expect(wantsHand($("chip"))).toBe(true);
  });

  it("not over plain text, fields or non-elements", () => {
    expect(wantsHand($("text"))).toBe(false);
    expect(wantsHand($("field"))).toBe(false);
    expect(wantsHand(null)).toBe(false);
  });
});
