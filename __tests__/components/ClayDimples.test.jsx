import { render } from "@testing-library/react";
import ClayDimples, { MAX_DIMPLES, clipToSurface, isOverText, nearInk, shouldDimple } from "@/components/ClayDimples";

const pointer = (type, target, { x = 100, y = 80, pointerType = "mouse", ...init } = {}) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, ...init });
  Object.defineProperty(e, "pointerType", { value: pointerType });
  target.dispatchEvent(e);
};
const click = (target, { x = 100, y = 80, detail = 1 } = {}) =>
  target.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x, clientY: y, detail }));
const dimples = () => document.querySelectorAll(".clay-dimple");

let host;
beforeEach(() => {
  // jsdom lays nothing out, so give the window a width for the scrollbar check.
  Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: 1000 });
  host = document.createElement("div");
  host.innerHTML = `
    <p id="clay">Some clay</p>
    <img id="pic" alt="" />
    <input id="field" />
    <textarea id="area"></textarea>
    <a id="teal" class="bg-accent"><span id="teal-text">Contact</span></a>
    <div data-no-dimple><span id="opted-out">x</span></div>
    <dialog id="dlg"><p id="inside">Inside</p></dialog>`;
  document.body.append(host);
});
afterEach(() => host.remove());

const $ = (id) => document.getElementById(id);

describe("ClayDimples", () => {
  it("renders nothing of its own", () => {
    const { container } = render(<ClayDimples />);
    expect(container).toBeEmptyDOMElement();
  });

  it("presses a dimple into the clay at the point of a mouse press, hidden from assistive tech", () => {
    render(<ClayDimples />);
    pointer("pointerdown", $("clay"), { x: 120, y: 90 });
    const [dimple] = dimples();
    expect(dimple.style.left).toBe("120px");
    expect(dimple.style.top).toBe("90px");
    const layer = dimple.parentElement;
    expect(layer).toHaveClass("clay-dimple-layer");
    expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(layer.parentElement).toBe(document.body);
  });

  it("removes a dimple when it has filled back in", () => {
    render(<ClayDimples />);
    pointer("pointerdown", $("clay"));
    dimples()[0].dispatchEvent(new Event("animationend"));
    expect(dimples()).toHaveLength(0);
  });

  it(`keeps at most ${MAX_DIMPLES}, dropping the oldest`, () => {
    render(<ClayDimples />);
    for (let i = 0; i < MAX_DIMPLES + 2; i++) pointer("pointerdown", $("clay"), { x: 10 + i });
    const lefts = [...dimples()].map((d) => d.style.left);
    expect(lefts).toHaveLength(MAX_DIMPLES);
    expect(lefts[0]).toBe("12px");
  });

  it.each(["pic", "field", "area", "teal-text", "opted-out"])("leaves no dimple on #%s", (id) => {
    render(<ClayDimples />);
    pointer("pointerdown", $(id));
    expect(dimples()).toHaveLength(0);
  });

  it("ignores right-clicks and modifier-key clicks", () => {
    render(<ClayDimples />);
    pointer("pointerdown", $("clay"), { button: 2 });
    pointer("pointerdown", $("clay"), { metaKey: true });
    pointer("pointerdown", $("clay"), { shiftKey: true });
    expect(dimples()).toHaveLength(0);
  });

  it("ignores a press on the window's scrollbar", () => {
    render(<ClayDimples />);
    pointer("pointerdown", document.documentElement, { x: 1005 });
    expect(dimples()).toHaveLength(0);
  });

  it("cancels the dimple when the press turns into a drag, but not for a small wobble", () => {
    render(<ClayDimples />);
    pointer("pointerdown", $("clay"), { x: 100, y: 100 });
    pointer("pointermove", $("clay"), { x: 102, y: 101 });
    expect(dimples()).toHaveLength(1);
    pointer("pointermove", $("clay"), { x: 120, y: 100 }); // selecting text
    expect(dimples()).toHaveLength(0);

    pointer("pointerdown", $("clay"), { x: 100, y: 100 });
    pointer("pointerup", $("clay"));
    pointer("pointermove", $("clay"), { x: 300, y: 300 }); // moving after release is fine
    expect(dimples()).toHaveLength(1);
  });

  it("makes a touch dimple on tap rather than on touch-down, so swipes leave nothing", () => {
    render(<ClayDimples />);
    pointer("pointerdown", $("clay"), { pointerType: "touch" });
    expect(dimples()).toHaveLength(0);
    click($("clay"), { x: 40, y: 50 });
    expect(dimples()).toHaveLength(1);
    expect(dimples()[0].style.left).toBe("40px");
  });

  it("makes no dimple for keyboard activation or for the click that follows a mouse press", () => {
    render(<ClayDimples />);
    pointer("pointerdown", $("clay"), { pointerType: "touch" });
    click($("clay"), { detail: 0 }); // Enter or Space: no point was pressed
    expect(dimples()).toHaveLength(0);

    pointer("pointerdown", $("clay"));
    click($("clay"));
    expect(dimples()).toHaveLength(1); // only the press, not the click too
  });

  it("puts dimples inside an open dialog, relative to it, and none on its backdrop", () => {
    render(<ClayDimples />);
    const dialog = $("dlg");
    dialog.setAttribute("open", "");
    dialog.getBoundingClientRect = () => ({ left: 50, top: 40, right: 450, bottom: 340, width: 400, height: 300 });

    pointer("pointerdown", $("inside"), { x: 150, y: 100 });
    const [dimple] = dimples();
    expect(dimple.parentElement.parentElement).toBe(dialog);
    expect(dimple.parentElement).toHaveClass("clay-dimple-layer-local");
    expect(dimple.style.left).toBe("100px");
    expect(dimple.style.top).toBe("60px");

    pointer("pointerdown", $("inside"), { x: 160, y: 110 }); // the same layer is reused
    expect(dialog.querySelectorAll(":scope > .clay-dimple-layer")).toHaveLength(1);

    pointer("pointerdown", dialog, { x: 600, y: 500 }); // the backdrop: that click closes it
    pointer("pointerdown", dialog, { x: 200, y: 200 }); // the dialog's own box, inside the panel
    expect(dimples()).toHaveLength(3);
  });

  it("removes its layers, dimples and listeners when unmounted", () => {
    const dialog = $("dlg");
    dialog.setAttribute("open", "");
    dialog.getBoundingClientRect = () => ({ left: 0, top: 0, right: 500, bottom: 500 });
    const { unmount } = render(<ClayDimples />);
    pointer("pointerdown", $("clay"));
    pointer("pointerdown", $("inside"));
    unmount();
    expect(document.querySelectorAll(".clay-dimple-layer, .clay-dimple")).toHaveLength(0);
    pointer("pointerdown", $("clay"));
    expect(dimples()).toHaveLength(0);
  });
});

describe("text under the pointer", () => {
  // jsdom has no layout, so fake the caret lookup and the character boxes.
  const fakeText = (text, boxes) => {
    const node = document.createTextNode(text);
    document.body.append(node);
    const original = document.createRange.bind(document);
    jest.spyOn(document, "createRange").mockImplementation(() => {
      const range = original();
      let start = 0;
      range.setStart = (_, i) => (start = i);
      range.setEnd = () => {};
      range.getClientRects = () => (boxes[start] ? [boxes[start]] : []);
      return range;
    });
    return node;
  };
  afterEach(() => {
    jest.restoreAllMocks();
    delete document.caretRangeFromPoint;
    delete document.caretPositionFromPoint;
  });

  const box = (left, top) => ({ left, top, right: left + 8, bottom: top + 16 });

  it("finds a letter through caretRangeFromPoint (Chrome, Safari)", () => {
    const node = fakeText("ab", [box(0, 0), box(8, 0)]);
    document.caretRangeFromPoint = () => ({ startContainer: node, startOffset: 1 });
    expect(isOverText(4, 8)).toBe(true); // inside the "a" before the caret
    expect(isOverText(12, 8)).toBe(true); // inside the "b" after it
    expect(isOverText(30, 8)).toBe(false); // the caret's line, but past the letters
    node.remove();
  });

  it("finds a letter through caretPositionFromPoint (Firefox)", () => {
    const node = fakeText("a", [box(0, 0)]);
    document.caretPositionFromPoint = () => ({ offsetNode: node, offset: 0 });
    expect(isOverText(4, 8)).toBe(true);
    node.remove();
  });

  it("is false off text or without caret support", () => {
    expect(isOverText(4, 8)).toBe(false);
    document.caretRangeFromPoint = () => ({ startContainer: document.body, startOffset: 0 });
    expect(isOverText(4, 8)).toBe(false);
    document.caretRangeFromPoint = () => null;
    expect(isOverText(4, 8)).toBe(false);
  });

  it("leaves no dimple when the press lands on a letter", () => {
    const node = fakeText("a", [box(90, 70)]);
    document.caretRangeFromPoint = () => ({ startContainer: node, startOffset: 0 });
    render(<ClayDimples />);
    pointer("pointerdown", document.body, { x: 94, y: 78 });
    expect(dimples()).toHaveLength(0);
    pointer("pointerdown", document.body, { x: 300, y: 300 }); // bare clay nearby
    expect(dimples()).toHaveLength(1);
    node.remove();
  });
});

describe("ink near the dimple", () => {
  afterEach(() => {
    delete document.elementFromPoint;
    delete document.caretRangeFromPoint;
    document.body.innerHTML = "";
  });

  it("is true when any point of the disc lands on an icon or a picture", () => {
    document.body.innerHTML = `<svg><path id="icon"/></svg><img id="pic" alt=""><p id="clay">x</p>`;
    const hit = (id) => (x) => document.getElementById(x >= 115 ? id : "clay");
    document.elementFromPoint = jest.fn((x) => hit("icon")(x));
    expect(nearInk(100, 100)).toBe(true); // the disc's right edge (100 + 15) reaches the icon
    document.elementFromPoint = jest.fn((x) => hit("pic")(x));
    expect(nearInk(100, 100)).toBe(true);
    expect(document.elementFromPoint).toHaveBeenCalledWith(115, 100);
  });

  it("is true when any point of the disc lands on a letter", () => {
    const node = document.createTextNode("a");
    document.body.append(node);
    const original = document.createRange.bind(document);
    jest.spyOn(document, "createRange").mockImplementation(() => {
      const range = original();
      range.setStart = () => {};
      range.setEnd = () => {};
      range.getClientRects = () => [{ left: 110, right: 120, top: 90, bottom: 110 }];
      return range;
    });
    document.caretRangeFromPoint = () => ({ startContainer: node, startOffset: 0 });
    expect(nearInk(100, 100)).toBe(true); // only the (115, 100) sample is inside the letter
    expect(nearInk(60, 100)).toBe(false);
    jest.restoreAllMocks();
  });

  it("is false on bare clay, and without hit testing", () => {
    expect(nearInk(100, 100)).toBe(false); // jsdom has no elementFromPoint
    document.elementFromPoint = () => null;
    expect(nearInk(100, 100)).toBe(false);
    document.body.innerHTML = `<div id="clay"></div>`;
    document.elementFromPoint = () => document.getElementById("clay");
    expect(nearInk(100, 100)).toBe(false);
  });
});

describe("clipToSurface", () => {
  const surface = (cls, rect, radius) => {
    document.body.innerHTML = `<div class="${cls}" style="border-top-left-radius: ${radius}"><span id="t"></span></div>`;
    const el = document.body.firstElementChild;
    el.getBoundingClientRect = () => ({ ...rect, right: rect.left + rect.width, bottom: rect.top + rect.height });
    return document.getElementById("t");
  };
  afterEach(() => (document.body.innerHTML = ""));

  it("clips a dimple at a surface's edge to the surface's rounded box", () => {
    const target = surface("clay-press", { left: 100, top: 100, width: 140, height: 44 }, "9999px");
    const dimple = document.createElement("span");
    clipToSurface(dimple, target, 104, 122); // 4px inside the pill's left end
    // In the dimple's coordinates the pill starts 10px right of its left edge (104 - 14 = 90).
    expect(dimple.style.clipPath).toBe(
      'path("M 32 -8 H 128 A 22 22 0 0 1 150 14 V 14 A 22 22 0 0 1 128 36 H 32 A 22 22 0 0 1 10 14 V 14 A 22 22 0 0 1 32 -8 Z")'
    );
  });

  it("uses square corners when the surface has no radius", () => {
    const target = surface("rounded-card", { left: 0, top: 0, width: 300, height: 200 }, "");
    const dimple = document.createElement("span");
    clipToSurface(dimple, target, 295, 100);
    expect(dimple.style.clipPath).toContain("A 0 0 0 0 1");
  });

  it("leaves a dimple well inside its surface, or off any surface, unclipped", () => {
    const target = surface("rounded-tile", { left: 0, top: 0, width: 300, height: 200 }, "16px");
    const dimple = document.createElement("span");
    clipToSurface(dimple, target, 150, 100);
    expect(dimple.style.clipPath).toBe("");
    document.body.innerHTML = `<p id="bare"></p>`;
    clipToSurface(dimple, document.getElementById("bare"), 0, 0);
    expect(dimple.style.clipPath).toBe("");
  });
});

describe("shouldDimple", () => {
  it("is false for anything that isn't an element", () => {
    expect(shouldDimple(document)).toBe(false);
    expect(shouldDimple(null)).toBe(false);
  });
});
