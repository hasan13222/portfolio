"use client";
import { useEffect } from "react";
import { TRAIL_LENGTH, settled, step, stretchFor, trailOpacity, trailScale } from "@/lib/cursor";
import { LIGHT_QUERY, isField, wantsHand } from "@/lib/pointer";

export const CURSOR_CLASS = "clay-cursor";

// The pointer is pressed into the clay. A teal dot sits on the pointer; a ring dented into the
// clay trails it and stretches along its path when it moves fast; a short trail of small dents
// follows the ring and closes up into it when the pointer stops; a press squeezes the ring. Over
// buttons, links and skill chips the clay cursor fades and the native hand pointer shows; over a
// field, the native text cursor. The dents use the clay's own shadows, so they lean with the
// pointer light and suit both themes.
//
// Only for a mouse with motion allowed (LIGHT_QUERY): phones, touch and reduced motion keep the
// native cursor, which also stays if this never runs. The layer lives on <body>, and inside the
// open project dialog while there is one, because the dialog sits in the browser's top layer.
// The animation loop stops once everything has caught up, so a still pointer costs nothing.
export default function ClayCursor() {
  useEffect(() => {
    const root = document.documentElement;
    const query = window.matchMedia(LIGHT_QUERY);

    let layer = null;
    let dot;
    let ring;
    let dents = [];
    let frame = 0;
    let dialogs = null;
    let placed = false;
    const target = { x: 0, y: 0 };
    let pos = { ring: { x: 0, y: 0 }, trail: [] };

    const piece = (className) => {
      const wrap = document.createElement("div");
      wrap.className = "clay-cursor-pos";
      const look = document.createElement("div");
      look.className = className;
      wrap.append(look);
      layer.append(wrap);
      return wrap;
    };

    const build = () => {
      layer = document.createElement("div");
      layer.className = "clay-cursor-layer";
      layer.setAttribute("aria-hidden", "true");
      layer.setAttribute("data-hidden", "");
      // Drawn back to front: the farthest dent first, the dot on top.
      dents = Array.from({ length: TRAIL_LENGTH }, () => piece("clay-cursor-trail")).reverse();
      dents.forEach((wrap, i) => {
        wrap.firstChild.style.transform = `scale(${trailScale(i)})`;
      });
      ring = piece("clay-cursor-ring");
      dot = piece("clay-cursor-dot");
    };

    // Inside a dialog that is still transformed (its lift-in), fixed positions are relative to
    // the dialog's box, not the viewport.
    const origin = () => {
      const parent = layer.parentElement;
      if (!parent || parent === document.body || getComputedStyle(parent).transform === "none") return { x: 0, y: 0 };
      const box = parent.getBoundingClientRect();
      return { x: box.left, y: box.top };
    };

    const draw = (stretch) => {
      const o = origin();
      const at = (p) => `translate3d(${p.x - o.x}px, ${p.y - o.y}px, 0)`;
      dot.style.transform = at(target);
      ring.style.transform = `${at(pos.ring)} rotate(${stretch.angle}deg) scale(${stretch.sx}, ${stretch.sy})`;
      let lead = pos.ring;
      pos.trail.forEach((p, i) => {
        dents[i].style.transform = at(p);
        dents[i].style.opacity = String(trailOpacity(i, Math.hypot(lead.x - p.x, lead.y - p.y)));
        lead = p;
      });
    };

    const tick = () => {
      frame = 0;
      const before = pos.ring;
      pos = step(pos, target);
      if (settled(pos, target)) {
        pos = { ring: { ...target }, trail: pos.trail.map(() => ({ ...target })) };
        draw(stretchFor(0, 0));
        return;
      }
      draw(stretchFor(pos.ring.x - before.x, pos.ring.y - before.y));
      frame = window.requestAnimationFrame(tick);
    };
    const run = () => {
      if (!frame) frame = window.requestAnimationFrame(tick);
    };

    const show = (visible) => {
      if (visible) layer.removeAttribute("data-hidden");
      else layer.setAttribute("data-hidden", "");
    };

    const onMove = (e) => {
      if (e.pointerType === "touch") {
        show(false);
        return;
      }
      target.x = e.clientX;
      target.y = e.clientY;
      if (!placed) {
        // First sighting: start everything on the pointer instead of flying in from a corner.
        placed = true;
        pos = { ring: { ...target }, trail: dents.map(() => ({ ...target })) };
      }
      classify(e.target);
      run();
    };
    // What the pointer is over: a field (the native text cursor), something clickable or a skill
    // chip (the native hand pointer), or bare clay (the clay cursor). Over the first two the clay
    // cursor fades out; it keeps following, so it is in place when the pointer comes back out.
    const classify = (el) => {
      const state = isField(el) ? "text" : wantsHand(el) ? "hand" : "";
      if (state) layer.setAttribute("data-state", state);
      else layer.removeAttribute("data-state");
      show(!state);
    };
    // Scrolling slides the page under a still pointer, so look again at what is under it.
    let scrollFrame = 0;
    const onScroll = () => {
      if (!placed || scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        if (layer) classify(document.elementFromPoint?.(target.x, target.y));
      });
    };
    const onDown = () => layer.setAttribute("data-down", "");
    const onUp = () => layer.removeAttribute("data-down");
    // relatedTarget is null when the pointer leaves the window.
    const onOut = (e) => {
      if (!e.relatedTarget) show(false);
    };
    const onBlur = () => show(false);

    // Follow the open dialog into the top layer, and come back out when it closes.
    const place = () => {
      const home = document.querySelector("dialog[open]") ?? document.body;
      if (layer.parentElement !== home) home.append(layer);
      if (!placed) return;
      draw(stretchFor(0, 0));
      // The dialog opened or closed under a still pointer: look again at what is under it.
      classify(document.elementFromPoint?.(target.x, target.y));
    };

    const enable = () => {
      if (layer) return;
      build();
      root.classList.add(CURSOR_CLASS);
      place();
      dialogs = new MutationObserver(place);
      dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      window.addEventListener("blur", onBlur);
      window.addEventListener("scroll", onScroll, { passive: true, capture: true });
      document.addEventListener("pointerout", onOut);
    };
    const disable = () => {
      if (!layer) return;
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(scrollFrame);
      frame = 0;
      scrollFrame = 0;
      dialogs.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("pointerout", onOut);
      root.classList.remove(CURSOR_CLASS);
      layer.remove();
      layer = null;
      placed = false;
    };

    // The query changes when the visitor turns on reduced motion or plugs in a mouse.
    const onQuery = () => (query.matches ? enable() : disable());
    if (query.matches) enable();
    query.addEventListener?.("change", onQuery);

    return () => {
      query.removeEventListener?.("change", onQuery);
      disable();
    };
  }, []);

  return null;
}
