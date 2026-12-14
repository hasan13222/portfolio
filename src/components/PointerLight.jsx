"use client";
import { useEffect } from "react";
import { LIGHT_QUERY, easeToward, hasSettled, lightFromPointer, quantize } from "@/lib/pointer";

// How long after the last scroll event the light starts following the pointer again.
const SCROLL_PAUSE_MS = 150;
// Light steps: coarse enough that most frames change nothing and skip the restyle.
const STEP = 0.05;
// A control the pointer has just left keeps easing its shadow back to raised until that
// transition ends. Light steps re-target it, so this is only the fallback if it never ends.
export const HOVER_OUT_MS = 1000;

// The cursor is the lamp: it sets --lx/--ly on <html>, and every shadow pair in globals.css leans
// away from it. The light eases after the pointer with a slight lag, stops working once it has
// settled, holds still while the page scrolls or the tab is hidden, and returns to the default
// (upper-left) light when the pointer leaves the window. Phones, keyboard-only use and reduced
// motion keep the default light, because LIGHT_QUERY doesn't match.
export default function PointerLight() {
  useEffect(() => {
    const root = document.documentElement;
    const query = window.matchMedia(LIGHT_QUERY);

    const current = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const written = { x: 0, y: 0 };
    let frame = 0;
    let scrollTimer = 0;
    let scrolling = false;
    let enabled = false;

    const write = () => {
      const x = quantize(current.x, STEP);
      const y = quantize(current.y, STEP);
      if (x === written.x && y === written.y) return;
      written.x = x;
      written.y = y;
      root.style.setProperty("--lx", String(x));
      root.style.setProperty("--ly", String(y));
    };

    // While the light moves, controls skip their box-shadow transition (--press-transition in
    // globals.css): each step would otherwise restart a 200ms shadow transition on every button.
    // It changes in the same style write as the light, so it costs no extra restyle.
    let moving = false;
    const setMoving = (next) => {
      if (next === moving) return;
      moving = next;
      if (next) root.style.setProperty("--press-transition", "background-color, color");
      else root.style.removeProperty("--press-transition");
    };

    const tick = () => {
      frame = 0;
      if (scrolling || document.hidden) return; // resumed by the scroll timer or visibilitychange
      current.x = easeToward(current.x, target.x);
      current.y = easeToward(current.y, target.y);
      if (hasSettled(current, target)) {
        current.x = target.x;
        current.y = target.y;
        write();
        setMoving(false);
        return; // settled: an idle page does no work
      }
      setMoving(true);
      write();
      frame = window.requestAnimationFrame(tick);
    };

    const run = () => {
      if (enabled && !frame) frame = window.requestAnimationFrame(tick);
    };

    const aim = (x, y) => {
      target.x = x;
      target.y = y;
      run();
    };

    const onMove = (e) => {
      const light = lightFromPointer(e.clientX, e.clientY, window.innerWidth, window.innerHeight);
      aim(light.x, light.y);
    };
    // A control the pointer leaves keeps its shadow transition long enough to ease back to
    // raised, even while the light is moving (see .clay-press and .clay-lift in globals.css).
    // Removing the mark mid-transition would cancel it and snap the shadow, so it ends with the
    // box-shadow transition (or the fallback timer). Not on transitioncancel: a light step
    // re-targeting the ease cancels the old transition and starts a new one.
    const easing = new Map();
    const unmark = (el) => {
      const entry = easing.get(el);
      if (!entry) return;
      window.clearTimeout(entry.timer);
      el.removeEventListener("transitionend", entry.onEnd);
      el.removeAttribute("data-press-easing");
      easing.delete(el);
    };
    const markHoverOut = (el) => {
      unmark(el);
      const onEnd = (e) => {
        if (e.target === el && e.propertyName === "box-shadow") unmark(el);
      };
      el.setAttribute("data-press-easing", "");
      el.addEventListener("transitionend", onEnd);
      easing.set(el, { onEnd, timer: window.setTimeout(() => unmark(el), HOVER_OUT_MS) });
    };
    const clearHoverOuts = () => {
      [...easing.keys()].forEach(unmark);
    };

    // relatedTarget is null when the pointer leaves the window: ease back to the default light.
    const onOut = (e) => {
      if (!e.relatedTarget) aim(0, 0);
      const control = e.target instanceof Element ? e.target.closest(".clay-press, .clay-lift") : null;
      if (control && !(e.relatedTarget instanceof Node && control.contains(e.relatedTarget))) markHoverOut(control);
    };
    const onScroll = () => {
      scrolling = true;
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        scrolling = false;
        run();
      }, SCROLL_PAUSE_MS);
    };
    const onVisibility = () => {
      if (!document.hidden) run();
    };

    const reset = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      current.x = current.y = target.x = target.y = written.x = written.y = 0;
      setMoving(false);
      clearHoverOuts();
      root.style.removeProperty("--lx");
      root.style.removeProperty("--ly");
    };

    const enable = () => {
      enabled = true;
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerout", onOut);
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
    };
    const disable = () => {
      enabled = false;
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(scrollTimer);
      scrolling = false;
      reset();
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
