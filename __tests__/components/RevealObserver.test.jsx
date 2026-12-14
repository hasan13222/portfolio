import { act, render } from "@testing-library/react";
import RevealObserver from "@/components/RevealObserver";
import { LIVE_CLASS, READY_CLASS, REVEAL_OPTIONS } from "@/lib/reveal";
import { installIntersectionObserver, restoreIntersectionObserver } from "@tests/helpers/observers";

const root = document.documentElement;
let observers;

beforeEach(() => {
  observers = installIntersectionObserver();
  root.classList.add(READY_CLASS);
  document.body.innerHTML = `
    <div id="card" data-reveal=""><ol><li id="item" data-reveal="item">a</li></ol></div>
    <div id="other" data-reveal=""></div>`;
});
afterEach(() => {
  restoreIntersectionObserver();
  root.className = "";
  document.body.innerHTML = "";
});

const $ = (id) => document.getElementById(id);
const revealed = (id) => $(id).hasAttribute("data-revealed");

describe("RevealObserver", () => {
  it("renders nothing and marks the reveal as live", () => {
    const { container } = render(<RevealObserver />);
    expect(container).toBeEmptyDOMElement();
    expect(root).toHaveClass(LIVE_CLASS);
  });

  it("watches only the outermost revealed elements, with the shared options", () => {
    render(<RevealObserver />);
    const [observer] = observers;
    expect(observer.options).toBe(REVEAL_OPTIONS);
    expect(observer.targets.map((t) => t.id)).toEqual(["card", "other"]);
  });

  it("reveals an element and everything inside it once it enters, then stops watching it", () => {
    render(<RevealObserver />);
    const [observer] = observers;
    observer.report($("card"), false);
    expect(revealed("card")).toBe(false);

    observer.report($("card"), true);
    expect(revealed("card")).toBe(true);
    expect(revealed("item")).toBe(true);
    expect(revealed("other")).toBe(false);
    expect(observer.targets.map((t) => t.id)).toEqual(["other"]);
  });

  it("watches revealed elements added later, and shows ones added inside a revealed section", async () => {
    render(<RevealObserver />);
    const [observer] = observers;
    observer.report($("card"), true);

    const late = document.createElement("section");
    late.innerHTML = `<div id="late" data-reveal=""></div>`;
    const extra = document.createElement("li");
    extra.id = "extra";
    extra.setAttribute("data-reveal", "item");
    const waiting = document.createElement("li");
    waiting.id = "waiting";
    waiting.setAttribute("data-reveal", "item");
    await act(async () => {
      document.body.append(late);
      $("card").querySelector("ol").append(extra);
      $("other").append(waiting);
    });

    expect(observer.targets.map((t) => t.id)).toContain("late");
    expect(revealed("extra")).toBe(true);
    // Inside a section still waiting: it comes in with that section.
    expect(revealed("waiting")).toBe(false);
    expect(observer.targets.map((t) => t.id)).not.toContain("waiting");
  });

  it("does nothing where the boot script didn't prepare the reveal", () => {
    root.classList.remove(READY_CLASS);
    render(<RevealObserver />);
    expect(observers).toHaveLength(0);
    expect(root).not.toHaveClass(LIVE_CLASS);
  });

  it("shows everything if the observer can't be created", () => {
    window.IntersectionObserver = function Broken() {
      throw new Error("unsupported");
    };
    render(<RevealObserver />);
    expect(root).not.toHaveClass(READY_CLASS);
  });

  it("stops watching when unmounted", () => {
    const { unmount } = render(<RevealObserver />);
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalled();
  });
});
