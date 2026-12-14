import { act, render, screen } from "@testing-library/react";
import Typewriter, { TYPE, deleteDelay, step, typeDelay } from "@/components/sections/Typewriter";
import { mockMedia } from "@tests/helpers/observers";

const phrases = ["Ab", "C d"];
const originalMatchMedia = window.matchMedia;
const fixed = (...values) => {
  let k = 0;
  return () => values[k++ % values.length];
};

describe("typing timing", () => {
  it("varies each key like a person, slower after a space, with an occasional hesitation", () => {
    expect(typeDelay("a", fixed(0, 0.9))).toBe(TYPE.keyMin);
    expect(typeDelay("a", fixed(1, 0.9))).toBe(TYPE.keyMin + TYPE.keySpread);
    expect(typeDelay(" ", fixed(0, 0.9))).toBe(TYPE.keyMin + TYPE.afterSpace);
    expect(typeDelay("a", fixed(0, 0))).toBe(TYPE.keyMin + TYPE.hesitation);
  });

  it("deletes faster and steadier than it types", () => {
    expect(deleteDelay(fixed(0))).toBe(TYPE.deleteMin);
    expect(deleteDelay(fixed(1))).toBe(TYPE.deleteMin + TYPE.deleteSpread);
    expect(TYPE.deleteMin + TYPE.deleteSpread).toBeLessThan(TYPE.keyMin + TYPE.keySpread);
  });
});

describe("step", () => {
  const rand = () => 0.5; // no hesitation; keys 90ms, deletes 41ms

  it("runs hold, delete, wait, then types the next phrase and holds it", () => {
    let s = { i: 0, n: 2, phase: "holding" };
    const seen = [];
    for (let k = 0; k < 9; k++) {
      const { state, delay } = step(s, phrases, rand);
      seen.push(`${state.phase}:${phrases[state.i].slice(0, state.n)}:${delay}`);
      s = state;
    }
    expect(seen).toEqual([
      "deleting:Ab:41",
      "deleting:A:41",
      `waiting::${TYPE.gap}`,
      "typing:C:90",
      `typing:C :${90 + TYPE.afterSpace}`,
      `holding:C d:${TYPE.hold}`,
      "deleting:C d:41",
      "deleting:C :41",
      "deleting:C:41",
    ]);
  });

  it("wraps from the last phrase to the first", () => {
    const { state } = step({ i: 1, n: 0, phase: "waiting" }, phrases, rand);
    expect(state).toEqual({ i: 0, n: 1, phase: "typing" });
  });
});

describe("Typewriter", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockMedia(false);
    jest.spyOn(Math, "random").mockReturnValue(0.5); // keys 90ms (210 after a space), deletes 41ms
  });
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
    window.matchMedia = originalMatchMedia;
  });

  const typed = (container) => container.querySelector(".tw-text").textContent;
  const renderInHero = () =>
    render(
      <section data-hero="">
        <Typewriter phrases={phrases} />
        <a href="#x">inside</a>
      </section>
    );

  it("gives screen readers every role once and hides the typing from them", () => {
    const { container } = render(<Typewriter phrases={phrases} />);
    expect(screen.getByText("Ab, C d")).toHaveClass("sr-only");
    const box = container.querySelector(".tw-box");
    expect(box).toHaveAttribute("aria-hidden", "true");
    // The longest role reserves the width.
    expect(box.querySelector(".tw-sizer")).toHaveTextContent("C d");
    expect(container.firstChild).toHaveAttribute("data-loop");
  });

  it("starts on the first role, fully typed and resting, then deletes and types the next", () => {
    const { container } = renderInHero();
    const root = container.querySelector(".typewriter");
    expect(typed(container)).toBe("Ab");
    expect(root).not.toHaveAttribute("data-typing");

    act(() => jest.advanceTimersByTime(TYPE.hold));
    expect(root).toHaveAttribute("data-typing"); // deleting: the caret holds solid
    act(() => jest.advanceTimersByTime(41 + 41 + TYPE.gap));
    expect(typed(container)).toBe("C");
    act(() => jest.advanceTimersByTime(90 + 210));
    expect(typed(container)).toBe("C d");
    expect(root).not.toHaveAttribute("data-typing"); // resting: the caret blinks
  });

  it("pauses while hovered, while focus is in the hero and while off screen, then carries on", () => {
    const { container } = renderInHero();
    const root = container.querySelector(".typewriter");
    const link = screen.getByRole("link");

    act(() => root.dispatchEvent(new Event("pointerenter")));
    act(() => jest.advanceTimersByTime(TYPE.hold + 3000));
    expect(typed(container)).toBe("Ab");
    act(() => root.dispatchEvent(new Event("pointerleave")));
    expect(typed(container)).toBe("Ab"); // resumes with the next step: the delete starts
    act(() => jest.advanceTimersByTime(200));
    expect(typed(container).length).toBeLessThan(2);

    act(() => link.dispatchEvent(new FocusEvent("focusin", { bubbles: true })));
    const frozen = typed(container);
    act(() => jest.advanceTimersByTime(3000));
    expect(typed(container)).toBe(frozen);
    // Focus moving within the hero keeps it paused; leaving the hero resumes it.
    act(() => link.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: root })));
    act(() => jest.advanceTimersByTime(3000));
    expect(typed(container)).toBe(frozen);
    act(() => link.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: null })));
    act(() => jest.advanceTimersByTime(3000));
    expect(typed(container)).not.toBe(frozen);
  });

  it("pauses while LoopPause marks it off screen", async () => {
    const { container } = renderInHero();
    const root = container.querySelector(".typewriter");
    await act(async () => root.setAttribute("data-loop-paused", ""));
    act(() => jest.advanceTimersByTime(TYPE.hold + 3000));
    expect(typed(container)).toBe("Ab");
    await act(async () => root.removeAttribute("data-loop-paused"));
    act(() => jest.advanceTimersByTime(300));
    expect(typed(container)).not.toBe("Ab");
  });

  it("stays on the first role under reduced motion, and stops when unmounted", () => {
    mockMedia(true);
    const { container, unmount } = render(<Typewriter phrases={phrases} />);
    act(() => jest.advanceTimersByTime(20000));
    expect(typed(container)).toBe("Ab");
    unmount();
    expect(jest.getTimerCount()).toBe(0);
  });
});
