import { act, render } from "@testing-library/react";
import PointerLight, { HOVER_OUT_MS } from "@/components/PointerLight";

const root = document.documentElement;
const prop = (name) => root.style.getPropertyValue(name);
const originalMatchMedia = window.matchMedia;

// A matchMedia whose answer the test can flip, firing the change listeners like a browser.
function mockMedia(matches) {
  const listeners = new Set();
  const query = {
    matches,
    addEventListener: (_, fn) => listeners.add(fn),
    removeEventListener: (_, fn) => listeners.delete(fn),
  };
  window.matchMedia = jest.fn(() => query);
  return {
    set(next) {
      query.matches = next;
      listeners.forEach((fn) => fn());
    },
  };
}

const move = (x, y) => act(() => window.dispatchEvent(new MouseEvent("pointermove", { clientX: x, clientY: y })));
const frames = (n = 200) => act(() => jest.advanceTimersByTime(16 * n));

beforeEach(() => {
  jest.useFakeTimers();
  window.innerWidth = 1000;
  window.innerHeight = 800;
});

afterEach(() => {
  jest.useRealTimers();
  window.matchMedia = originalMatchMedia;
  root.removeAttribute("style");
});

describe("PointerLight", () => {
  it("renders nothing", () => {
    mockMedia(true);
    const { container } = render(<PointerLight />);
    expect(container).toBeEmptyDOMElement();
  });

  it("eases the light toward the pointer and holds the press transition until it settles", () => {
    mockMedia(true);
    render(<PointerLight />);
    move(1000, 0); // top right: x = 1, y = -1

    frames(3);
    const early = Number(prop("--lx"));
    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThan(1); // still catching up: the lamp lags the pointer
    expect(prop("--press-transition")).toBe("background-color, color");

    frames();
    expect(prop("--lx")).toBe("1");
    expect(prop("--ly")).toBe("-1");
    expect(prop("--press-transition")).toBe(""); // settled: controls ease their shadows again
  });

  it("returns to the default light when the pointer leaves the window", () => {
    mockMedia(true);
    render(<PointerLight />);
    move(0, 0);
    frames();
    expect(prop("--lx")).toBe("-1");

    act(() => document.dispatchEvent(new MouseEvent("pointerout", { relatedTarget: null })));
    frames();
    expect(prop("--lx")).toBe("0");
    expect(prop("--ly")).toBe("0");
  });

  it("ignores the pointer moving between elements inside the window", () => {
    mockMedia(true);
    render(<PointerLight />);
    move(0, 0);
    frames();
    act(() => document.dispatchEvent(new MouseEvent("pointerout", { relatedTarget: document.body })));
    frames();
    expect(prop("--lx")).toBe("-1");
  });

  it("holds the light still while the page scrolls, then catches up", () => {
    mockMedia(true);
    render(<PointerLight />);
    act(() => window.dispatchEvent(new Event("scroll")));
    move(1000, 400);
    act(() => jest.advanceTimersByTime(100)); // still scrolling
    expect(prop("--lx")).toBe("");

    frames(); // the scroll pause ends and the light follows
    expect(prop("--lx")).toBe("1");
  });

  it("holds the light still while the tab is hidden, then catches up when it shows", () => {
    mockMedia(true);
    const hidden = jest.spyOn(document, "hidden", "get").mockReturnValue(true);
    render(<PointerLight />);
    move(1000, 400);
    frames();
    expect(prop("--lx")).toBe("");

    hidden.mockReturnValue(false);
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    frames();
    expect(prop("--lx")).toBe("1");
    hidden.mockRestore();
  });

  it("does nothing for touch screens, keyboard-only use or reduced motion", () => {
    mockMedia(false);
    render(<PointerLight />);
    move(1000, 0);
    frames();
    expect(prop("--lx")).toBe("");
  });

  it("starts and stops when the device or motion setting changes", () => {
    const media = mockMedia(false);
    render(<PointerLight />);
    act(() => media.set(true));
    move(1000, 0);
    frames();
    expect(prop("--lx")).toBe("1");

    act(() => media.set(false)); // for example, reduced motion turned on
    expect(prop("--lx")).toBe("");
    move(0, 0);
    frames();
    expect(prop("--lx")).toBe("");
  });

  it("keeps a control easing its shadow for a moment after the pointer leaves it", () => {
    mockMedia(true);
    document.body.innerHTML = `<a class="clay-press" id="pill"><span id="label">CV</span></a><p id="away">x</p>`;
    render(<PointerLight />);
    const pill = document.getElementById("pill");
    const out = (from, to) =>
      act(() => from.dispatchEvent(new MouseEvent("pointerout", { bubbles: true, relatedTarget: to })));

    out(document.getElementById("label"), pill); // moving within the control: no mark
    expect(pill).not.toHaveAttribute("data-press-easing");

    out(pill, document.getElementById("away"));
    expect(pill).toHaveAttribute("data-press-easing");
    act(() => jest.advanceTimersByTime(HOVER_OUT_MS - 50));
    out(pill, document.getElementById("away")); // leaving again restarts the timer
    act(() => jest.advanceTimersByTime(100));
    expect(pill).toHaveAttribute("data-press-easing");
    act(() => jest.advanceTimersByTime(HOVER_OUT_MS));
    expect(pill).not.toHaveAttribute("data-press-easing");

    out(pill, null); // leaving the window from a control also marks it
    expect(pill).toHaveAttribute("data-press-easing");
    out(document, null); // a target that isn't an element is ignored
    document.body.innerHTML = "";
  });

  it("keeps a lifted skill chip's face easing back down after the pointer leaves it", () => {
    mockMedia(true);
    document.body.innerHTML = `<a class="clay-lift-host"><span class="clay-lift" id="face"><span id="icon">R</span></span></a><p id="away">x</p>`;
    render(<PointerLight />);
    const face = document.getElementById("face");
    act(() =>
      document.getElementById("icon").dispatchEvent(
        new MouseEvent("pointerout", { bubbles: true, relatedTarget: document.getElementById("away") })
      )
    );
    expect(face).toHaveAttribute("data-press-easing");
    document.body.innerHTML = "";
  });

  it("ends the hover-out mark when the control's shadow transition ends", () => {
    mockMedia(true);
    document.body.innerHTML = `<a class="clay-press" id="pill"><span id="label">CV</span></a>`;
    render(<PointerLight />);
    const pill = document.getElementById("pill");
    const end = (target, propertyName) =>
      act(() => {
        const e = new Event("transitionend", { bubbles: true });
        Object.defineProperty(e, "propertyName", { value: propertyName });
        target.dispatchEvent(e);
      });
    act(() => pill.dispatchEvent(new MouseEvent("pointerout", { bubbles: true, relatedTarget: document.body })));

    end(pill, "color"); // another property finishing first doesn't end it
    end(document.getElementById("label"), "box-shadow"); // nor does a child's transition
    expect(pill).toHaveAttribute("data-press-easing");
    end(pill, "box-shadow");
    expect(pill).not.toHaveAttribute("data-press-easing");
    act(() => jest.advanceTimersByTime(HOVER_OUT_MS)); // the fallback timer was cleared
    expect(pill).not.toHaveAttribute("data-press-easing");
    document.body.innerHTML = "";
  });

  it("clears hover-out marks when it turns off", () => {
    const media = mockMedia(true);
    document.body.innerHTML = `<a class="clay-press" id="pill">CV</a>`;
    render(<PointerLight />);
    const pill = document.getElementById("pill");
    act(() => pill.dispatchEvent(new MouseEvent("pointerout", { bubbles: true, relatedTarget: document.body })));
    expect(pill).toHaveAttribute("data-press-easing");
    act(() => media.set(false));
    expect(pill).not.toHaveAttribute("data-press-easing");
    document.body.innerHTML = "";
  });

  it("clears the light and its listeners when unmounted", () => {
    mockMedia(true);
    const { unmount } = render(<PointerLight />);
    move(1000, 0);
    frames(3);
    unmount();
    expect(prop("--lx")).toBe("");
    expect(prop("--press-transition")).toBe("");
    move(0, 0);
    frames();
    expect(prop("--lx")).toBe("");
  });
});
