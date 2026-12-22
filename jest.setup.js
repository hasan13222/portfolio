import "@testing-library/jest-dom";

// A fixed fake backend for every test, whatever .env says; tests never call a real API.
process.env.NEXT_PUBLIC_API_URL = "https://api.test/api";

// jsdom does not implement <dialog>. These stubs mirror the browser closely enough
// for ProjectCard: showModal opens it, close closes it and fires the `close` event.
if (typeof HTMLDialogElement !== "undefined") {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
}

// next-themes reads matchMedia when Providers mounts; jsdom does not implement it.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

// jsdom has no canvas. Answer like a browser without WebGL, so ChatOrb shows its CSS fallback.
if (typeof HTMLCanvasElement !== "undefined") {
  HTMLCanvasElement.prototype.getContext = () => null;
}
