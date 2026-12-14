import { fireEvent, render } from "@testing-library/react";
import CardStack, { StackItem } from "@/components/sections/CardStack";

// jsdom does no layout, so the test plays the browser: pin offsets from the stack's CSS
// variables, every card 300px tall, and each element's top from `tops`.
const TOP = 100;
const GAP = 10;
const ROW_GAP = 40;
let height;
let tops;
let rootBox;
let frames;

// Runs the animation frames queued so far, as the browser would on its next paint.
const flush = () => {
  const queued = frames;
  frames = [];
  queued.forEach((cb) => cb());
};
const scroll = () => {
  fireEvent.scroll(window);
  flush();
};

const realComputed = window.getComputedStyle;
const realMatchMedia = window.matchMedia;

beforeEach(() => {
  height = 300;
  tops = new Map();
  rootBox = { top: 0, bottom: 1000 };
  window.innerHeight = 768;
  window.scrollY = 0;
  jest.spyOn(window, "getComputedStyle").mockImplementation((el) =>
    el.hasAttribute("data-stack")
      ? { getPropertyValue: (name) => ({ "--stack-top": `${TOP}px`, "--stack-gap": `${GAP}px` })[name] ?? "", rowGap: `${ROW_GAP}px` }
      : realComputed(el)
  );
  jest.spyOn(Element.prototype, "getClientRects").mockImplementation(function rects() {
    return this.classList.contains("hide-me") ? [] : [{}];
  });
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function box() {
    if (this.hasAttribute("data-stack")) return rootBox;
    return { top: tops.get(this.dataset.testid) ?? 0 };
  });
  jest.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(() => height);
  frames = [];
  jest.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => frames.push(cb));
  jest.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  window.scrollTo = jest.fn();
});

afterEach(() => {
  jest.restoreAllMocks();
  window.matchMedia = realMatchMedia;
});

function renderStack(count = 3, hidden = []) {
  const utils = render(
    <CardStack>
      {Array.from({ length: count }, (_, i) => (
        <StackItem key={i} index={i} className={hidden.includes(i) ? "hide-me" : ""}>
          <article>
            <a href={`#c${i}`}>Card {i}</a>
          </article>
        </StackItem>
      ))}
    </CardStack>
  );
  const root = utils.container.querySelector("[data-stack]");
  const items = [...root.querySelectorAll(":scope > [data-stack-item]")];
  items.forEach((el, i) => {
    el.dataset.testid = `item${i}`;
  });
  flush();
  return { ...utils, root, items };
}

const scaleOf = (item) => item.firstElementChild.style.transform;
const dimOf = (item) => item.querySelector("[data-stack-dim]").style.opacity;

describe("StackItem", () => {
  it("pins a step lower than the card before and sits above it", () => {
    const { items } = renderStack(3);
    expect(items[2].style.getPropertyValue("--i")).toBe("2");
    expect(items[2]).toHaveClass("[top:calc(var(--stack-top)+var(--i)*var(--stack-gap))]");
    expect(items[2].style.zIndex).toBe("3");
    expect(items[0]).toHaveClass("group-data-[stack=on]/stack:sticky");
  });
});

describe("CardStack", () => {
  it("turns on when the pinned stack fits, giving every card the tallest card's height", () => {
    const { root } = renderStack(3);
    expect(root).toHaveAttribute("data-stack", "on");
    expect(root.style.getPropertyValue("--stack-h")).toBe("300px");
  });

  it("pads the cards so the stack leaves as one, without changing the list's spacing", () => {
    const { items } = renderStack(3);
    expect(items.map((el) => el.style.paddingBottom)).toEqual(["20px", "10px", "0px"]);
    expect(items.map((el) => el.style.marginTop)).toEqual(["", "-20px", "-10px"]);
  });

  it("shrinks and dims covered cards from the scroll position, and runs back the same way", () => {
    const { items } = renderStack(3);
    // Card 1 pinned over card 0; card 2 halfway over card 1 (it covers from 410 down to 120).
    tops.set("item0", 100).set("item1", 110).set("item2", 265);
    scroll();
    expect(scaleOf(items[0])).toBe("scale(0.955)");
    expect(scaleOf(items[1])).toBe("scale(0.985)");
    expect(scaleOf(items[2])).toBe("");
    expect(Number(dimOf(items[0]))).toBeCloseTo(0.075);
    expect(dimOf(items[2])).toBe("");

    tops.set("item1", 500).set("item2", 900); // scrolled back up: nothing covered
    scroll();
    expect(items.map(scaleOf)).toEqual(["", "", ""]);
    expect(items.map(dimOf)).toEqual(["", "", ""]);
  });

  it("leaves the last frame alone while the stack is off screen", () => {
    const { items } = renderStack(3);
    tops.set("item0", 100).set("item1", 110).set("item2", 120);
    scroll();
    const before = items.map(scaleOf);
    rootBox = { top: -3000, bottom: -10 };
    tops.set("item1", 900).set("item2", 900);
    scroll();
    expect(items.map(scaleOf)).toEqual(before);
  });

  it("pins the whole stack higher, and pauses between cards, when it is too tall for the viewport", () => {
    height = 700; // last pin 120 + 700 + 16 = 836: 68px too tall for 768
    const { root, items } = renderStack(3);
    expect(root).toHaveAttribute("data-stack", "on");
    expect(root.style.getPropertyValue("--stack-top")).toBe("32px");
    const dwell = Math.round(768 * 0.3);
    expect(items.map((el) => el.style.marginTop)).toEqual(["", `${dwell - 20}px`, `${dwell - 10}px`]);
    // Shifted pins drive the frame: card 1 pinned at 42 covers card 0 fully.
    tops.set("item0", 32).set("item1", 42).set("item2", 900);
    scroll();
    expect(scaleOf(items[0])).toBe("scale(0.97)");
  });

  it("reads the breakpoint's own pin offset again on resize, not the last shift", () => {
    height = 700;
    const { root } = renderStack(3);
    expect(root.style.getPropertyValue("--stack-top")).toBe("32px");
    window.innerHeight = 2000;
    fireEvent(window, new Event("resize"));
    expect(root.style.getPropertyValue("--stack-top")).toBe("");
  });

  it("is a plain list under reduced motion", () => {
    window.matchMedia = (query) => ({ matches: query.includes("reduce"), addEventListener: () => {}, removeEventListener: () => {} });
    const { root } = renderStack(3);
    expect(root).toHaveAttribute("data-stack", "off");
  });

  it("is a plain list for a single card", () => {
    const { root } = renderStack(1);
    expect(root).toHaveAttribute("data-stack", "off");
  });

  it("counts only the cards that show", () => {
    const { items } = renderStack(4, [3]);
    expect(items.map((el) => el.style.paddingBottom)).toEqual(["20px", "10px", "0px", ""]);
  });

  it("turns off and clears the frame when reduced motion is switched on", () => {
    let listener;
    let reduce = false;
    window.matchMedia = () => ({
      get matches() {
        return reduce;
      },
      addEventListener: (_, fn) => {
        listener = fn;
      },
      removeEventListener: () => {},
    });
    const { root, items } = renderStack(3);
    tops.set("item0", 100).set("item1", 110).set("item2", 120);
    scroll();
    expect(scaleOf(items[0])).not.toBe("");
    reduce = true;
    listener();
    flush();
    expect(root).toHaveAttribute("data-stack", "off");
    expect(items.map(scaleOf)).toEqual(["", "", ""]);
    expect(items.map(dimOf)).toEqual(["", "", ""]);
    expect(items[1].style.marginTop).toBe("");
  });

  it("scrolls a covered card back on top when a keyboard user tabs into it", () => {
    const { getByText } = renderStack(3);
    window.scrollY = 1000;
    rootBox = { top: -500, bottom: 500 }; // the stack starts at 500 in the page
    tops.set("item1", 110); // card 1 pinned over card 0
    getByText("Card 0").focus();
    flush(); // a frame later, after the browser's own scroll to the focused link
    // Card 1's place in the list is 500 + 340; card 0 is on top once that is 100 + 300 below the view.
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 440, behavior: "instant" });
  });

  it("doesn't scroll for a card that is already on top, or the last card", () => {
    const { getByText } = renderStack(3);
    window.scrollY = 1000;
    tops.set("item1", 450).set("item2", 900); // card 1 still below card 0
    getByText("Card 0").focus();
    getByText("Card 2").focus();
    flush();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("doesn't move focus around while off", () => {
    window.matchMedia = (query) => ({ matches: query.includes("reduce"), addEventListener: () => {}, removeEventListener: () => {} });
    const { getByText } = renderStack(3);
    tops.set("item1", 110);
    getByText("Card 0").focus();
    flush();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("doesn't scroll if the stack turned off before the frame ran", () => {
    let listener;
    let reduce = false;
    window.matchMedia = () => ({ get matches() { return reduce; }, addEventListener: (_, fn) => { listener = fn; }, removeEventListener: () => {} });
    const { getByText } = renderStack(3);
    window.scrollY = 1000;
    rootBox = { top: -500, bottom: 500 };
    tops.set("item1", 110);
    getByText("Card 0").focus();
    reduce = true;
    listener();
    flush();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("ignores focus outside the cards", () => {
    const { root } = renderStack(3);
    tops.set("item1", 110);
    const stray = document.createElement("button");
    root.appendChild(stray);
    flush();
    stray.focus();
    flush();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("stops listening once unmounted", () => {
    const { unmount, items } = renderStack(3);
    tops.set("item0", 100).set("item1", 500).set("item2", 900);
    scroll();
    expect(scaleOf(items[0])).toBe("");
    unmount();
    tops.set("item1", 110).set("item2", 120);
    scroll();
    expect(scaleOf(items[0])).toBe("");
  });
});
