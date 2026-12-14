import { act, render } from "@testing-library/react";
import LoopPause from "@/components/LoopPause";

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
  glow.setAttribute("data-loop", "");
  document.body.append(glow);
});
afterEach(() => {
  window.IntersectionObserver = original;
  glow.remove();
});

const paused = () => glow.hasAttribute("data-loop-paused");

describe("LoopPause", () => {
  it("renders nothing", () => {
    const { container } = render(<LoopPause />);
    expect(container).toBeEmptyDOMElement();
  });

  it("pauses the loop while it is off screen and resumes it when it returns", () => {
    render(<LoopPause />);
    const [observer] = observers;
    expect(observer.targets).toEqual([glow]);
    expect(paused()).toBe(false);

    observer.report(glow, false);
    expect(paused()).toBe(true);
    observer.report(glow, true);
    expect(paused()).toBe(false);
  });

  it("pauses the loop while the tab is hidden", () => {
    render(<LoopPause />);
    const hidden = jest.spyOn(document, "hidden", "get").mockReturnValue(true);
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(paused()).toBe(true);

    hidden.mockReturnValue(false);
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(paused()).toBe(false);
    hidden.mockRestore();
  });

  it("stops observing and un-pauses when unmounted", () => {
    const { unmount } = render(<LoopPause />);
    observers[0].report(glow, false);
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalled();
    expect(paused()).toBe(false);
  });

  it("does nothing without a looping element or IntersectionObserver support", () => {
    glow.remove();
    render(<LoopPause />);
    expect(observers).toHaveLength(0);

    document.body.append(glow);
    window.IntersectionObserver = undefined;
    render(<LoopPause />);
    expect(paused()).toBe(false);
  });
});
