import { act, render } from "@testing-library/react";
import ClayCursor, { CURSOR_CLASS } from "@/components/ClayCursor";
import { TRAIL_LENGTH } from "@/lib/cursor";
import { mockMedia } from "@tests/helpers/observers";

const root = document.documentElement;
const originalMatchMedia = window.matchMedia;
const layer = () => document.querySelector(".clay-cursor-layer");
const ring = () => layer().querySelector(".clay-cursor-ring").parentElement;
const dot = () => layer().querySelector(".clay-cursor-dot").parentElement;

function pointer(type, target, { x = 0, y = 0, pointerType = "mouse", relatedTarget = null } = {}) {
  const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, relatedTarget });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  act(() => target.dispatchEvent(event));
}
const frames = (n = 200) => act(() => jest.advanceTimersByTime(16 * n));

beforeEach(() => {
  jest.useFakeTimers();
  document.body.innerHTML = `<p id="clay">clay</p><button id="btn">Go</button><input id="field" /><span class="clay-lift-host"><span id="chip">React</span></span>`;
});
afterEach(() => {
  jest.useRealTimers();
  window.matchMedia = originalMatchMedia;
  root.className = "";
  document.body.innerHTML = "";
});
const $ = (id) => document.getElementById(id);

describe("ClayCursor", () => {
  it("keeps the native cursor where the clay cursor doesn't apply", () => {
    mockMedia(false);
    const { container } = render(<ClayCursor />);
    expect(container).toBeEmptyDOMElement();
    expect(root).not.toHaveClass(CURSOR_CLASS);
    expect(layer()).toBeNull();
  });

  it("builds a hidden dot, ring and trail, shown on the first move", () => {
    mockMedia(true);
    render(<ClayCursor />);
    expect(root).toHaveClass(CURSOR_CLASS);
    expect(layer()).toHaveAttribute("aria-hidden", "true");
    expect(layer()).toHaveAttribute("data-hidden");
    expect(layer().querySelectorAll(".clay-cursor-trail")).toHaveLength(TRAIL_LENGTH);

    pointer("pointermove", $("clay"), { x: 120, y: 80 });
    expect(layer()).not.toHaveAttribute("data-hidden");
    frames(1);
    // The first sighting starts everything on the pointer, not flying in from a corner.
    expect(dot().style.transform).toBe("translate3d(120px, 80px, 0)");
    expect(ring().style.transform).toContain("translate3d(120px, 80px, 0)");
  });

  it("puts the dot on the pointer and lets the ring trail, stretching, then settle round", () => {
    mockMedia(true);
    render(<ClayCursor />);
    pointer("pointermove", $("clay"), { x: 0, y: 0 });
    frames();
    pointer("pointermove", $("clay"), { x: 300, y: 0 });
    frames(1);
    expect(dot().style.transform).toBe("translate3d(300px, 0px, 0)");
    const moving = ring().style.transform;
    expect(moving).not.toContain("translate3d(300px");
    expect(moving).toMatch(/scale\(1\.\d+, 0\.\d+\)/);
    const trail = [...layer().querySelectorAll(".clay-cursor-trail")].map((el) => Number(el.parentElement.style.opacity));
    expect(trail.some((o) => o > 0)).toBe(true);

    frames();
    expect(ring().style.transform).toBe("translate3d(300px, 0px, 0) rotate(0deg) scale(1, 1)");
  });

  it("gives way to the hand pointer over clickable things and skill chips, and the text cursor in fields", () => {
    mockMedia(true);
    render(<ClayCursor />);
    pointer("pointermove", $("btn"), { x: 10, y: 10 });
    expect(layer()).toHaveAttribute("data-state", "hand");
    expect(layer()).toHaveAttribute("data-hidden");

    pointer("pointermove", $("chip"), { x: 10, y: 20 });
    expect(layer()).toHaveAttribute("data-state", "hand");
    expect(layer()).toHaveAttribute("data-hidden");

    pointer("pointermove", $("field"), { x: 10, y: 40 });
    expect(layer()).toHaveAttribute("data-state", "text");
    expect(layer()).toHaveAttribute("data-hidden");

    pointer("pointermove", $("clay"), { x: 10, y: 70 });
    expect(layer()).not.toHaveAttribute("data-state");
    expect(layer()).not.toHaveAttribute("data-hidden");
  });

  it("looks again at what is under a still pointer when the page scrolls", () => {
    mockMedia(true);
    render(<ClayCursor />);
    pointer("pointermove", $("clay"), { x: 10, y: 10 });
    document.elementFromPoint = jest.fn(() => $("btn"));
    act(() => window.dispatchEvent(new Event("scroll")));
    frames(1);
    expect(document.elementFromPoint).toHaveBeenCalledWith(10, 10);
    expect(layer()).toHaveAttribute("data-state", "hand");
    delete document.elementFromPoint;
  });

  it("squeezes on press, hides for touch and when the pointer leaves the window", () => {
    mockMedia(true);
    render(<ClayCursor />);
    pointer("pointermove", $("clay"), { x: 10, y: 10 });
    pointer("pointerdown", $("clay"));
    expect(layer()).toHaveAttribute("data-down");
    pointer("pointerup", $("clay"));
    expect(layer()).not.toHaveAttribute("data-down");

    pointer("pointerout", $("clay"), { relatedTarget: $("btn") });
    expect(layer()).not.toHaveAttribute("data-hidden");
    pointer("pointerout", $("clay"));
    expect(layer()).toHaveAttribute("data-hidden");

    pointer("pointermove", $("clay"), { x: 10, y: 10 });
    act(() => window.dispatchEvent(new Event("blur")));
    expect(layer()).toHaveAttribute("data-hidden");

    pointer("pointermove", $("clay"), { x: 10, y: 10, pointerType: "touch" });
    expect(layer()).toHaveAttribute("data-hidden");
  });

  it("moves into an open dialog, which sits in the top layer, and back out when it closes", async () => {
    mockMedia(true);
    render(<ClayCursor />);
    pointer("pointermove", $("clay"), { x: 10, y: 10 });
    const dialog = document.createElement("dialog");
    document.body.append(dialog);

    // The pointer was over a control when the dialog opened under it, and now rests on plain text.
    pointer("pointermove", $("btn"), { x: 10, y: 10 });
    expect(layer()).toHaveAttribute("data-state", "hand");
    document.elementFromPoint = jest.fn(() => dialog);
    await act(async () => dialog.setAttribute("open", ""));
    expect(layer().parentElement).toBe(dialog);
    expect(layer()).not.toHaveAttribute("data-state");
    expect(layer()).not.toHaveAttribute("data-hidden");
    delete document.elementFromPoint;
    // While the dialog is still transformed (lifting in), positions are relative to its box.
    dialog.style.transform = "translateY(20px)";
    dialog.getBoundingClientRect = () => ({ left: 100, top: 50 });
    pointer("pointermove", $("clay"), { x: 300, y: 200 });
    frames(1);
    expect(dot().style.transform).toBe("translate3d(200px, 150px, 0)");

    await act(async () => dialog.removeAttribute("open"));
    expect(layer().parentElement).toBe(document.body);
  });

  it("switches off and restores the native cursor when the query stops matching or it unmounts", () => {
    const media = mockMedia(true);
    const { unmount } = render(<ClayCursor />);
    act(() => media.set(false));
    expect(root).not.toHaveClass(CURSOR_CLASS);
    expect(layer()).toBeNull();

    act(() => media.set(true));
    expect(root).toHaveClass(CURSOR_CLASS);
    act(() => media.set(true)); // a repeated change doesn't build a second cursor
    expect(document.querySelectorAll(".clay-cursor-layer")).toHaveLength(1);

    unmount();
    expect(root).not.toHaveClass(CURSOR_CLASS);
    expect(layer()).toBeNull();
    expect(media.listenerCount()).toBe(0);
  });
});
