import { createRef } from "react";
import { act, render, screen } from "@testing-library/react";
import ChatOrb, { RIBBONS } from "@/components/ChatOrb";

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

// The orb's button sits with its centre at (500, 500).
function renderOrb(props = {}) {
  render(<ChatOrb aria-label="Ask about Jamil" {...props} />);
  const button = screen.getByRole("button", { name: "Ask about Jamil" });
  button.getBoundingClientRect = () => ({ left: 472, top: 472, width: 56, height: 56, right: 528, bottom: 528 });
  const float = button.querySelector(".chat-orb-float");
  const prop = (name) => float.style.getPropertyValue(name);
  return { button, float, prop };
}

beforeEach(() => jest.useFakeTimers());

afterEach(() => {
  jest.useRealTimers();
  window.matchMedia = originalMatchMedia;
});

describe("ChatOrb", () => {
  it("is a button that forwards its ref and props, reading 'AI' inside a decorative picture, with no chat icon", () => {
    mockMedia(false);
    const ref = createRef();
    const onClick = jest.fn();
    render(<ChatOrb ref={ref} aria-label="Ask about Jamil" aria-expanded={false} onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Ask about Jamil" });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-loop");
    expect(button.querySelector(".chat-orb-float")).toHaveAttribute("aria-hidden", "true");
    expect(button.querySelector(".chat-orb-shape > .chat-orb-body")).toBeInTheDocument();
    expect(button.querySelectorAll(".chat-orb-swirl")).toHaveLength(2);
    expect(button.querySelectorAll(".chat-orb-body > svg.chat-orb-ribbons")).toHaveLength(1);
    expect(button.querySelector("svg:not(.chat-orb-ribbons)")).toBeNull();
    expect(button.querySelector(".chat-orb-label")).toHaveTextContent("AI");
    // The label is decoration: the button's name stays the aria-label.
    expect(button).toHaveAccessibleName("Ask about Jamil");
    act(() => button.click());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows its state: idle, open with a close cross, and busy while a reply is on its way", () => {
    mockMedia(false);
    const { rerender } = render(<ChatOrb aria-label="Chat" />);
    const button = screen.getByRole("button", { name: "Chat" });
    expect(button).toHaveAttribute("data-state", "idle");

    rerender(<ChatOrb aria-label="Chat" open />);
    expect(button).toHaveAttribute("data-state", "open");
    expect(button.querySelector("svg.chat-orb-icon")).toBeInTheDocument();
    expect(button.querySelector(".chat-orb-label")).toBeNull();

    rerender(<ChatOrb aria-label="Chat" open busy />);
    expect(button).toHaveAttribute("data-state", "busy");
  });

  it("leans toward a nearby pointer, easing in, and settles back when it leaves", () => {
    mockMedia(true);
    const { prop } = renderOrb();

    move(560, 500); // 60px to the right of the centre
    frames(2);
    const early = parseFloat(prop("--mx"));
    expect(early).toBeGreaterThan(0);

    frames();
    const settled = parseFloat(prop("--mx"));
    expect(settled).toBeGreaterThan(early);
    expect(parseFloat(prop("--my"))).toBe(0);
    expect(parseFloat(prop("--near"))).toBeGreaterThan(0);

    act(() => document.documentElement.dispatchEvent(new MouseEvent("pointerleave")));
    frames();
    expect(prop("--mx")).toBe("0.00px");
    expect(prop("--near")).toBe("0.000");
  });

  it("does not move for a pointer far away", () => {
    mockMedia(true);
    const { prop } = renderOrb();
    move(100, 100);
    frames();
    expect(prop("--mx")).toBe("0.00px");
  });

  it("stays still without a mouse or under reduced motion, and stops when that changes", () => {
    const media = mockMedia(false);
    const { prop } = renderOrb();
    move(540, 500);
    frames();
    expect(prop("--mx")).toBe("");

    media.set(true);
    move(540, 500);
    frames();
    expect(parseFloat(prop("--mx"))).toBeGreaterThan(0);

    media.set(false);
    expect(prop("--mx")).toBe("");
    move(560, 500);
    frames();
    expect(prop("--mx")).toBe("");
  });

  it("stops listening when it unmounts", () => {
    mockMedia(true);
    const remove = jest.spyOn(window, "removeEventListener");
    const { unmount } = render(<ChatOrb aria-label="Chat" />);
    unmount();
    expect(remove).toHaveBeenCalledWith("pointermove", expect.any(Function));
    remove.mockRestore();
  });

  describe("light ribbons", () => {
    const proto = window.SVGSVGElement.prototype;
    let pause;
    let unpause;
    let setTime;

    beforeEach(() => {
      pause = proto.pauseAnimations = jest.fn();
      unpause = proto.unpauseAnimations = jest.fn();
      setTime = proto.setCurrentTime = jest.fn();
    });

    afterEach(() => {
      delete proto.pauseAnimations;
      delete proto.unpauseAnimations;
      delete proto.setCurrentTime;
    });

    it("draws two S-shaped Bézier ribbons, each as bloom, glow and core strokes of one flowing path", () => {
      mockMedia(false);
      const { button } = renderOrb();
      const svg = button.querySelector("svg.chat-orb-ribbons");
      expect(RIBBONS).toHaveLength(2);

      for (const ribbon of RIBBONS) {
        // Every shape has the same commands, so the browser can blend between them.
        for (const d of ribbon.paths) expect(d.replace(/[^A-Z]/g, "")).toBe("MCS");
        const path = [...svg.querySelectorAll("defs path")].find((p) => p.id.endsWith(`-${ribbon.name}`));
        expect(path).toHaveAttribute("d", ribbon.paths[0]);
        const animate = path.querySelector("animate");
        expect(animate).toHaveAttribute("attributeName", "d");
        expect(animate).toHaveAttribute("repeatCount", "indefinite");
        expect(animate).toHaveAttribute("dur", ribbon.dur);
        // The loop ends where it starts, so it never jumps.
        const values = animate.getAttribute("values").split(";");
        expect(values).toEqual([...ribbon.paths, ribbon.paths[0]]);
        expect(animate.getAttribute("keyTimes").split(";")).toHaveLength(values.length);

        const layers = [...svg.querySelectorAll("use")].filter((u) => u.getAttribute("href") === `#${path.id}`);
        expect(layers.map((u) => u.getAttribute("class"))).toEqual(["chat-orb-ribbon-bloom", "chat-orb-ribbon-glow", "chat-orb-ribbon-core"]);
        expect(layers[0].getAttribute("filter")).toMatch(/^url\(#.+-bloom\)$/);
        expect(layers[1].getAttribute("filter")).toMatch(/^url\(#.+-glow\)$/);
        expect(layers[2]).not.toHaveAttribute("filter");
      }
      const blur = (name) => svg.querySelector(`filter[id$="-${name}"] feGaussianBlur`).getAttribute("stdDeviation");
      expect(blur("glow")).toBe("2");
      expect(blur("bloom")).toBe("5");
    });

    it("flows, pauses while LoopPause marks the orb paused, and resumes", async () => {
      mockMedia(false);
      const { button } = renderOrb();
      expect(unpause).toHaveBeenCalledTimes(1);

      await act(async () => button.setAttribute("data-loop-paused", ""));
      expect(pause).toHaveBeenCalledTimes(1);

      await act(async () => button.removeAttribute("data-loop-paused"));
      expect(unpause).toHaveBeenCalledTimes(2);
    });

    it("rests on the first shape under reduced motion, and flows once that is turned off", () => {
      const media = mockMedia(true); // the reduced-motion query matches
      renderOrb();
      expect(pause).toHaveBeenCalled();
      expect(setTime).toHaveBeenCalledWith(0);
      expect(unpause).not.toHaveBeenCalled();

      act(() => media.set(false));
      expect(unpause).toHaveBeenCalledTimes(1);
    });

    it("leaves the ribbons alone where SVG animation control is missing", () => {
      delete proto.pauseAnimations;
      mockMedia(false);
      expect(() => renderOrb()).not.toThrow();
    });
  });
});
