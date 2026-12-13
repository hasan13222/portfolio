import { act, render } from "@testing-library/react";
import GlowPause from "@/components/GlowPause";

let observers;
class FakeObserver {
  constructor(callback) {
    this.callback = callback;
    this.targets = [];
    this.disconnect = jest.fn();
    observers.push(this);
  }
  observe(el) {
    this.targets.push(el);
  }
  report(el, isIntersecting) {
    act(() => this.callback([{ target: el, isIntersecting }]));
  }
}

const original = window.IntersectionObserver;
let glow;
beforeEach(() => {
  observers = [];
  window.IntersectionObserver = FakeObserver;
  glow = document.createElement("div");
  glow.setAttribute("data-glow", "");
  document.body.append(glow);
});
afterEach(() => {
  window.IntersectionObserver = original;
  glow.remove();
});

const paused = () => glow.hasAttribute("data-glow-paused");

describe("GlowPause", () => {
  it("renders nothing", () => {
    const { container } = render(<GlowPause />);
    expect(container).toBeEmptyDOMElement();
  });

  it("pauses the glow while it is off screen and resumes it when it returns", () => {
    render(<GlowPause />);
    const [observer] = observers;
    expect(observer.targets).toEqual([glow]);
    expect(paused()).toBe(false);

    observer.report(glow, false);
    expect(paused()).toBe(true);
    observer.report(glow, true);
    expect(paused()).toBe(false);
  });

  it("pauses the glow while the tab is hidden", () => {
    render(<GlowPause />);
    const hidden = jest.spyOn(document, "hidden", "get").mockReturnValue(true);
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(paused()).toBe(true);

    hidden.mockReturnValue(false);
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(paused()).toBe(false);
    hidden.mockRestore();
  });

  it("stops observing and un-pauses when unmounted", () => {
    const { unmount } = render(<GlowPause />);
    observers[0].report(glow, false);
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalled();
    expect(paused()).toBe(false);
  });

  it("does nothing without a glowing element or IntersectionObserver support", () => {
    glow.remove();
    render(<GlowPause />);
    expect(observers).toHaveLength(0);

    document.body.append(glow);
    window.IntersectionObserver = undefined;
    render(<GlowPause />);
    expect(paused()).toBe(false);
  });
});
