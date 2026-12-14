"use client";
import { useEffect } from "react";

// Pauses every decorative loop on the page ([data-loop]: the portrait's waves and the typewriter
// title in the hero) while it is off screen or the tab is hidden, by setting data-loop-paused,
// which globals.css maps to animation-play-state: paused. A loop nobody can see should never run.
export default function LoopPause() {
  useEffect(() => {
    const elements = [...document.querySelectorAll("[data-loop]")];
    if (!elements.length || typeof IntersectionObserver === "undefined") return undefined;

    const onScreen = new Map(elements.map((el) => [el, true]));
    const apply = () => {
      for (const [el, visible] of onScreen) {
        if (visible && !document.hidden) el.removeAttribute("data-loop-paused");
        else el.setAttribute("data-loop-paused", "");
      }
    };

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) onScreen.set(entry.target, entry.isIntersecting);
      apply();
    });
    elements.forEach((el) => observer.observe(el));
    document.addEventListener("visibilitychange", apply);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", apply);
      elements.forEach((el) => el.removeAttribute("data-loop-paused"));
    };
  }, []);

  return null;
}
