"use client";
import { forwardRef, useEffect, useId, useRef } from "react";
import { FiX } from "react-icons/fi";
import { magnetOffset } from "@/lib/orb";
import { easeToward, hasSettled, LIGHT_QUERY } from "@/lib/pointer";

// The chat's launcher: a living glass orb in place of a chat icon. Its outline slowly morphs like
// liquid; inside, an iridescent gradient (the site's teal and mint with cool blue and soft violet)
// flows on its own, independent of the outline, with two luminous S-shaped ribbons (SVG Bézier
// paths) flowing across it from edge to edge; a soft halo glows behind it. It reads "AI"; while the panel is open that becomes a close cross. On hover
// (or keyboard focus) it grows a little, the halo brightens and a quicker current fades in inside,
// as it does while a reply is on its way (state "busy"). All of that is CSS (.chat-orb in
// globals.css) except the ribbons' flowing paths (SVG, below); all of it is paused by LoopPause when
// the tab is hidden and still under reduced motion.
//
// With a mouse and motion allowed (LIGHT_QUERY), the orb is magnetic: as the pointer comes near
// it leans toward it, its colours shift after the pointer and the halo brightens. Only the
// picture moves (.chat-orb-float); the button itself stays put, so it is never harder to click.
// The easing loop stops once the orb has caught up, so a still pointer costs nothing.
// The two light ribbons, in the orb's own 56px space. Each is an S-shaped cubic Bézier that runs
// past both edges (the glass clips it): one runs shallow from the upper left to the lower right,
// the other steep from the bottom up to the top right, so they cross at different angles. A ribbon flows
// by easing its path through these shapes and back; every shape has the same commands (M C S), so
// the browser can blend between them, and the ribbon never breaks or disappears.
export const RIBBONS = [
  {
    name: "rise",
    dur: "7s",
    begin: "0s",
    paths: [
      "M -6 15 C 12 0, 21 31, 28 28 S 44 56, 62 40",
      "M -6 22 C 14 7, 19 22, 28 31 S 42 47, 62 33",
      "M -6 11 C 10 11, 24 39, 28 25 S 47 51, 62 46",
    ],
  },
  {
    name: "fall",
    dur: "8s",
    begin: "-3s",
    paths: [
      "M 4 62 C 0 42, 26 44, 27 30 S 52 16, 50 -6",
      "M 9 62 C 4 46, 31 40, 30 28 S 47 12, 46 -6",
      "M 1 62 C -2 38, 23 46, 25 32 S 55 20, 54 -6",
    ],
  },
];

// SMIL easing: out to each shape and back to the first, with a soft ease on every leg.
const KEY_TIMES = "0;0.33;0.67;1";
const KEY_SPLINES = "0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1";
const STILL_QUERY = "(prefers-reduced-motion: reduce)";

// Each ribbon is three strokes of one path, widest first: a soft cyan bloom, bright cyan light
// round the core, and a sharp white core. The path flows with SMIL (<animate> on d), which every
// current browser runs, including Safari, where CSS path() animation does not. SMIL ignores CSS
// animation-play-state, so this pauses it by hand: under reduced motion (resting on the first
// shape) and while LoopPause marks the orb paused (data-loop-paused).
function Ribbons() {
  const svgRef = useRef(null);
  const id = useId().replace(/:/g, "");

  useEffect(() => {
    const svg = svgRef.current;
    const button = svg?.closest("button");
    if (!svg || !button || typeof svg.pauseAnimations !== "function") return undefined;
    const still = window.matchMedia(STILL_QUERY);
    const sync = () => {
      if (still.matches) {
        svg.pauseAnimations();
        svg.setCurrentTime?.(0);
      } else if (button.hasAttribute("data-loop-paused")) svg.pauseAnimations();
      else svg.unpauseAnimations();
    };
    const observer = new MutationObserver(sync);
    observer.observe(button, { attributes: true, attributeFilter: ["data-loop-paused"] });
    still.addEventListener?.("change", sync);
    sync();
    return () => {
      observer.disconnect();
      still.removeEventListener?.("change", sync);
    };
  }, []);

  return (
    <svg ref={svgRef} className="chat-orb-ribbons" viewBox="0 0 56 56" focusable="false">
      <defs>
        <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <filter id={`${id}-bloom`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        {RIBBONS.map((ribbon) => (
          <path key={ribbon.name} id={`${id}-${ribbon.name}`} d={ribbon.paths[0]}>
            <animate
              attributeName="d"
              values={[...ribbon.paths, ribbon.paths[0]].join(";")}
              keyTimes={KEY_TIMES}
              keySplines={KEY_SPLINES}
              calcMode="spline"
              dur={ribbon.dur}
              begin={ribbon.begin}
              repeatCount="indefinite"
            />
          </path>
        ))}
      </defs>
      {RIBBONS.map((ribbon) => (
        <g key={ribbon.name} className="chat-orb-ribbon" fill="none" strokeLinecap="round">
          <use href={`#${id}-${ribbon.name}`} className="chat-orb-ribbon-bloom" filter={`url(#${id}-bloom)`} />
          <use href={`#${id}-${ribbon.name}`} className="chat-orb-ribbon-glow" filter={`url(#${id}-glow)`} />
          <use href={`#${id}-${ribbon.name}`} className="chat-orb-ribbon-core" />
        </g>
      ))}
    </svg>
  );
}

const ChatOrb = forwardRef(function ChatOrb({ open, busy, ...props }, ref) {
  const floatRef = useRef(null);

  useEffect(() => {
    const float = floatRef.current;
    const host = float?.parentElement;
    if (!float || !host) return undefined;
    const query = window.matchMedia(LIGHT_QUERY);

    const current = { x: 0, y: 0, near: 0 };
    const target = { x: 0, y: 0, near: 0 };
    let frame = 0;

    const paint = () => {
      float.style.setProperty("--mx", `${current.x.toFixed(2)}px`);
      float.style.setProperty("--my", `${current.y.toFixed(2)}px`);
      float.style.setProperty("--near", current.near.toFixed(3));
    };

    const tick = () => {
      current.x = easeToward(current.x, target.x, 0.16);
      current.y = easeToward(current.y, target.y, 0.16);
      current.near = easeToward(current.near, target.near, 0.16);
      const done = hasSettled(current, target, 0.05) && Math.abs(current.near - target.near) < 0.005;
      if (done) Object.assign(current, target);
      paint();
      frame = done ? 0 : requestAnimationFrame(tick);
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      // The button never moves, so its box is the orb's home.
      const box = host.getBoundingClientRect();
      Object.assign(target, magnetOffset(e.clientX, e.clientY, box.left + box.width / 2, box.top + box.height / 2));
      run();
    };
    const release = () => {
      Object.assign(target, { x: 0, y: 0, near: 0 });
      run();
    };

    const start = () => {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", release);
    };
    const stop = () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", release);
      cancelAnimationFrame(frame);
      frame = 0;
      Object.assign(current, { x: 0, y: 0, near: 0 });
      Object.assign(target, current);
      float.style.removeProperty("--mx");
      float.style.removeProperty("--my");
      float.style.removeProperty("--near");
    };
    const sync = () => (query.matches ? start() : stop());

    sync();
    query.addEventListener?.("change", sync);
    return () => {
      query.removeEventListener?.("change", sync);
      stop();
    };
  }, []);

  return (
    <button ref={ref} type="button" data-loop="" data-state={busy ? "busy" : open ? "open" : "idle"} className="chat-orb" {...props}>
      <span ref={floatRef} className="chat-orb-float" aria-hidden="true">
        <span className="chat-orb-glow" />
        <span className="chat-orb-shape">
          <span className="chat-orb-body">
            <span className="chat-orb-swirl" />
            <span className="chat-orb-swirl chat-orb-swirl-fast" />
            <span className="chat-orb-core" />
            <Ribbons />
            <span className="chat-orb-light" />
          </span>
        </span>
        {open ? <FiX className="chat-orb-icon" size={22} /> : <span className="chat-orb-label">AI</span>}
      </span>
    </button>
  );
});

export default ChatOrb;
