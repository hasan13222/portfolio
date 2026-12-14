import { LIVE_CLASS, READY_CLASS, REVEAL_BOOT, REVEAL_FAILSAFE_MS, REVEAL_OPTIONS, revealIndex } from "@/lib/reveal";
import { installIntersectionObserver, mockMedia, restoreIntersectionObserver } from "@tests/helpers/observers";

const root = document.documentElement;
const originalMatchMedia = window.matchMedia;
// The boot script is inline in <head>; run it the same way the browser would.
// eslint-disable-next-line no-new-func
const boot = () => new Function(REVEAL_BOOT)();

beforeEach(() => {
  jest.useFakeTimers();
  root.className = "";
});
afterEach(() => {
  jest.useRealTimers();
  window.matchMedia = originalMatchMedia;
  restoreIntersectionObserver();
  root.className = "";
});

describe("REVEAL_BOOT", () => {
  it("lets sections start hidden where the reveal can run", () => {
    installIntersectionObserver();
    mockMedia(false);
    boot();
    expect(root).toHaveClass(READY_CLASS);
    expect(window.matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
  });

  it("shows everything again if the reveal never starts", () => {
    installIntersectionObserver();
    mockMedia(false);
    boot();
    jest.advanceTimersByTime(REVEAL_FAILSAFE_MS);
    expect(root).not.toHaveClass(READY_CLASS);
  });

  it("keeps the reveal once it has started", () => {
    installIntersectionObserver();
    mockMedia(false);
    boot();
    root.classList.add(LIVE_CLASS);
    jest.advanceTimersByTime(REVEAL_FAILSAFE_MS);
    expect(root).toHaveClass(READY_CLASS);
  });

  it("hides nothing under reduced motion or without IntersectionObserver", () => {
    installIntersectionObserver();
    mockMedia(true);
    boot();
    expect(root).not.toHaveClass(READY_CLASS);

    mockMedia(false);
    delete window.IntersectionObserver;
    boot();
    expect(root).not.toHaveClass(READY_CLASS);
  });
});

describe("reveal settings", () => {
  it("reveals tall sections too (threshold 0) a little before they are fully in", () => {
    expect(REVEAL_OPTIONS.threshold).toBe(0);
    expect(REVEAL_OPTIONS.rootMargin).toMatch(/^0px 0px -\d+% 0px$/);
  });

  it("puts an element's stagger index in a CSS variable", () => {
    expect(revealIndex(3)).toEqual({ "--reveal-i": 3 });
  });
});
