"use client";
import { forwardRef, useEffect, useRef } from "react";
import { FiMessageCircle, FiX } from "react-icons/fi";
import { canvasSize, leanToward } from "@/lib/orb";
import { createOrbRenderer } from "@/lib/orbShader";
import { easeToward, LIGHT_QUERY } from "@/lib/pointer";

const STILL_QUERY = "(prefers-reduced-motion: reduce)";
const ORB_SIZE = 56; // CSS px, the size of .chat-orb
const FRAME_MS = 1000 / 30; // the flow is slow, so 30 frames a second looks the same as 60
const EASE = 0.12;

// The chat's launcher: a still glass sphere with luminous energy flowing inside it, behind a white
// chat bubble icon. A small WebGL shader draws the sphere (src/lib/orbShader.js); the outline never
// moves, scales or changes shape. The icon becomes a close cross while the panel is open. On hover, keyboard focus and while a reply is on its way (state "busy") the energy
// brightens and flows faster, and with a mouse (LIGHT_QUERY) it leans toward a nearby pointer.
//
// It draws only when someone can see it move: LoopPause's data-loop-paused stops it off screen and
// in a hidden tab, and reduced motion leaves one still frame. Without WebGL, or if the GPU drops
// the context, the CSS sphere under the canvas (.chat-orb-glass) shows instead.
const ChatOrb = forwardRef(function ChatOrb({ open, busy, ...props }, ref) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = canvas.closest("button");
    const still = window.matchMedia(STILL_QUERY);
    const mouse = window.matchMedia(LIGHT_QUERY);

    let renderer = null;
    let frame = 0;
    let last = 0;
    // `time` runs faster with energy instead of being scaled by it, so a change of pace never jumps.
    const flow = { time: 0, energy: 0, x: 0, y: 0 };
    let lean = { x: 0, y: 0 };

    const draw = (state) => renderer.draw({ size: canvasSize(ORB_SIZE, window.devicePixelRatio), ...state });

    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const elapsed = now - last;
      if (elapsed < FRAME_MS - 2) return;
      last = now;
      const lively = button.dataset.state === "busy" || button.matches(":hover, :focus-visible");
      flow.energy = easeToward(flow.energy, lively ? 1 : 0, EASE);
      flow.x = easeToward(flow.x, lean.x, EASE);
      flow.y = easeToward(flow.y, lean.y, EASE);
      // Capped, so the flow picks up where it left off after a pause.
      flow.time += (Math.min(elapsed, 100) / 1000) * (1 + flow.energy);
      draw(flow);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!renderer) return;
      if (still.matches) draw({ time: 0 });
      else if (!button.hasAttribute("data-loop-paused")) frame = requestAnimationFrame(tick);
    };

    const build = () => {
      renderer = createOrbRenderer(canvas);
      canvas.toggleAttribute("data-live", Boolean(renderer));
      if (renderer) draw(flow);
      sync();
    };
    const onLost = (e) => {
      e.preventDefault(); // lets the browser restore it
      renderer = null;
      canvas.removeAttribute("data-live");
      sync();
    };

    const onMove = (e) => {
      const box = button.getBoundingClientRect();
      lean = leanToward(e.clientX, e.clientY, box.left + box.width / 2, box.top + box.height / 2);
    };
    const release = () => {
      lean = { x: 0, y: 0 };
    };
    const unfollow = () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", release);
      release();
    };
    const follow = () => {
      unfollow();
      if (!mouse.matches) return;
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", release);
    };

    const observer = new MutationObserver(sync);
    observer.observe(button, { attributes: true, attributeFilter: ["data-loop-paused"] });
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", build);
    still.addEventListener?.("change", sync);
    mouse.addEventListener?.("change", follow);
    build();
    follow();

    return () => {
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", build);
      still.removeEventListener?.("change", sync);
      mouse.removeEventListener?.("change", follow);
      unfollow();
      cancelAnimationFrame(frame);
      renderer?.dispose();
    };
  }, []);

  return (
    <button ref={ref} type="button" data-loop="" data-state={busy ? "busy" : open ? "open" : "idle"} className="chat-orb" {...props}>
      <span className="chat-orb-picture" aria-hidden="true">
        <span className="chat-orb-glow" />
        <span className="chat-orb-glass">
          <canvas ref={canvasRef} className="chat-orb-canvas" />
        </span>
        {open ? <FiX className="chat-orb-icon" size={22} /> : <FiMessageCircle className="chat-orb-icon" size={24} />}
      </span>
    </button>
  );
});

export default ChatOrb;
