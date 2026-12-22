import { createRef } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import ChatOrb from "@/components/ChatOrb";
import { createOrbRenderer } from "@/lib/orbShader";
import { LIGHT_QUERY } from "@/lib/pointer";

jest.mock("@/lib/orbShader", () => ({ createOrbRenderer: jest.fn() }));

const STILL_QUERY = "(prefers-reduced-motion: reduce)";
const originalMatchMedia = window.matchMedia;

// A matchMedia whose answers the test can flip, firing the change listeners like a browser.
function mockMedia({ mouse = false, still = false } = {}) {
  const make = (matches) => {
    const listeners = new Set();
    return { matches, listeners, addEventListener: (_, fn) => listeners.add(fn), removeEventListener: (_, fn) => listeners.delete(fn) };
  };
  const queries = { [LIGHT_QUERY]: make(mouse), [STILL_QUERY]: make(still) };
  window.matchMedia = (query) => queries[query];
  const set = (query) => (matches) =>
    act(() => {
      queries[query].matches = matches;
      queries[query].listeners.forEach((fn) => fn());
    });
  return { setMouse: set(LIGHT_QUERY), setStill: set(STILL_QUERY) };
}

let renderer;
const draws = () => renderer.draw.mock.calls.length;
const lastDraw = () => renderer.draw.mock.calls.at(-1)[0];
const run = (ms = 3000) => act(() => jest.advanceTimersByTime(ms));
const move = (x, y) => act(() => window.dispatchEvent(new MouseEvent("pointermove", { clientX: x, clientY: y })));

// The orb's button sits with its centre at (500, 500).
function renderOrb(props = {}) {
  const view = render(<ChatOrb aria-label="Ask about Jamil" {...props} />);
  const button = screen.getByRole("button", { name: "Ask about Jamil" });
  button.getBoundingClientRect = () => ({ left: 472, top: 472, width: 56, height: 56, right: 528, bottom: 528 });
  return { ...view, button, canvas: button.querySelector("canvas") };
}

beforeEach(() => {
  jest.useFakeTimers();
  renderer = { draw: jest.fn(), dispose: jest.fn() };
  createOrbRenderer.mockReset().mockImplementation(() => renderer);
  mockMedia();
});

afterEach(() => {
  jest.useRealTimers();
  window.matchMedia = originalMatchMedia;
});

describe("ChatOrb", () => {
  it("is a button that forwards its ref and props, with a chat bubble icon in a decorative picture", () => {
    const ref = createRef();
    const onClick = jest.fn();
    const { button, canvas } = renderOrb({ ref, onClick, "aria-expanded": false });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-loop");
    expect(button.querySelector(".chat-orb-picture")).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveAttribute("data-live");
    expect(button.querySelectorAll("svg.chat-orb-icon")).toHaveLength(1);
    expect(button).toHaveTextContent("");
    // The icon is decoration: the button's name stays the aria-label.
    expect(button).toHaveAccessibleName("Ask about Jamil");
    act(() => button.click());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows its state: idle, open with a close cross, and busy while a reply is on its way", () => {
    const { button, rerender } = renderOrb();
    expect(button).toHaveAttribute("data-state", "idle");
    const bubble = button.querySelector("svg.chat-orb-icon").innerHTML;

    rerender(<ChatOrb aria-label="Ask about Jamil" open />);
    expect(button).toHaveAttribute("data-state", "open");
    expect(button.querySelectorAll("svg.chat-orb-icon")).toHaveLength(1);
    expect(button.querySelector("svg.chat-orb-icon").innerHTML).not.toBe(bubble);

    rerender(<ChatOrb aria-label="Ask about Jamil" open busy />);
    expect(button).toHaveAttribute("data-state", "busy");
    // One renderer for the life of the button, whatever its state.
    expect(createOrbRenderer).toHaveBeenCalledTimes(1);
  });

  it("flows at about 30 frames a second, at twice the CSS size on a standard screen", () => {
    renderOrb();
    run(1000);
    expect(draws()).toBeGreaterThan(20);
    expect(draws()).toBeLessThan(40);
    expect(lastDraw().size).toBe(112);
    expect(lastDraw().time).toBeGreaterThan(0.5);
    expect(lastDraw().energy).toBe(0);
  });

  it("gains energy and flows faster while busy", () => {
    const { rerender } = renderOrb();
    run();
    const calm = lastDraw().time;
    rerender(<ChatOrb aria-label="Ask about Jamil" busy />);
    run();
    expect(lastDraw().energy).toBeGreaterThan(0.9);
    expect(lastDraw().time - calm).toBeGreaterThan(calm * 1.5);
  });

  it("stops while LoopPause marks it paused, and resumes without a jump", async () => {
    const { button } = renderOrb();
    run();
    await act(async () => button.setAttribute("data-loop-paused", ""));
    const [count, time] = [draws(), lastDraw().time];
    run(60000);
    expect(draws()).toBe(count);

    await act(async () => button.removeAttribute("data-loop-paused"));
    run(50);
    expect(draws()).toBeGreaterThan(count);
    expect(lastDraw().time - time).toBeLessThan(0.3);
  });

  it("rests on one still frame under reduced motion, and flows once that is turned off", () => {
    const { setStill } = mockMedia({ still: true });
    renderOrb();
    const count = draws();
    expect(lastDraw()).toEqual({ size: 112, time: 0 });
    run();
    expect(draws()).toBe(count);

    setStill(false);
    run();
    expect(draws()).toBeGreaterThan(count);
  });

  it("leans only its insides toward a nearby pointer, and settles when it leaves", () => {
    mockMedia({ mouse: true });
    const { button } = renderOrb();
    move(560, 500);
    run();
    expect(lastDraw().x).toBeGreaterThan(0.5);
    expect(lastDraw().y).toBeCloseTo(0);
    // The sphere itself stays put.
    expect(button.querySelector("[style]")).toBeNull();

    act(() => document.documentElement.dispatchEvent(new MouseEvent("pointerleave")));
    run();
    expect(lastDraw().x).toBeCloseTo(0);
  });

  it("ignores the pointer without a mouse, and follows when one appears", () => {
    const { setMouse } = mockMedia();
    renderOrb();
    move(560, 500);
    run();
    expect(lastDraw().x).toBe(0);

    setMouse(true);
    move(560, 500);
    run();
    expect(lastDraw().x).toBeGreaterThan(0.5);

    setMouse(false);
    run();
    expect(lastDraw().x).toBeCloseTo(0);
  });

  it("leaves the CSS sphere showing without WebGL", () => {
    createOrbRenderer.mockReturnValue(null);
    const { button, canvas } = renderOrb();
    run();
    expect(canvas).not.toHaveAttribute("data-live");
    expect(button.querySelector("svg.chat-orb-icon")).toBeInTheDocument();
  });

  it("falls back when the GPU drops the context, and rebuilds when it returns", () => {
    const { canvas } = renderOrb();
    run();
    // fireEvent returns false when the event was prevented, which is what asks for a restore.
    const lost = new Event("webglcontextlost", { cancelable: true });
    expect(fireEvent(canvas, lost)).toBe(false);
    expect(canvas).not.toHaveAttribute("data-live");
    const count = draws();
    run();
    expect(draws()).toBe(count);

    fireEvent(canvas, new Event("webglcontextrestored"));
    expect(canvas).toHaveAttribute("data-live");
    expect(createOrbRenderer).toHaveBeenCalledTimes(2);
    run();
    expect(draws()).toBeGreaterThan(count + 1);
  });

  it("stops drawing and listening when it unmounts", () => {
    mockMedia({ mouse: true });
    const remove = jest.spyOn(window, "removeEventListener");
    const { unmount } = renderOrb();
    unmount();
    const count = draws();
    run();
    expect(draws()).toBe(count);
    expect(renderer.dispose).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledWith("pointermove", expect.any(Function));
    remove.mockRestore();
  });
});
