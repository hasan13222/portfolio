import { act } from "@testing-library/react";

// A controllable IntersectionObserver (jsdom has none). install() swaps it in and returns the
// list of created observers; each one records its targets and options, and report() fires its
// callback as the browser would.
export class FakeIntersectionObserver {
  static instances = [];

  constructor(callback, options) {
    this.callback = callback;
    this.options = options;
    this.targets = [];
    this.disconnect = jest.fn(() => {
      this.targets = [];
    });
    FakeIntersectionObserver.instances.push(this);
  }

  observe(el) {
    this.targets.push(el);
  }

  unobserve(el) {
    this.targets = this.targets.filter((t) => t !== el);
  }

  report(el, isIntersecting = true) {
    act(() => this.callback([{ target: el, isIntersecting }]));
  }
}

const original = typeof window !== "undefined" ? window.IntersectionObserver : undefined;

export function installIntersectionObserver() {
  FakeIntersectionObserver.instances = [];
  window.IntersectionObserver = FakeIntersectionObserver;
  return FakeIntersectionObserver.instances;
}

export function restoreIntersectionObserver() {
  window.IntersectionObserver = original;
}

// A matchMedia whose answer a test can flip, firing change listeners like a browser.
export function mockMedia(matches) {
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
    listenerCount: () => listeners.size,
  };
}
