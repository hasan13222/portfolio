"use client";
import { useEffect } from "react";

// Pauses the breathing glow (`.clay-glow` in globals.css) on every [data-glow] element while it
// is off screen or the tab is hidden: a decorative loop should never run where nobody can see it.
export default function GlowPause() {
  useEffect(() => {
    const elements = [...document.querySelectorAll("[data-glow]")];
    if (!elements.length || typeof IntersectionObserver === "undefined") return undefined;

    const onScreen = new Map(elements.map((el) => [el, true]));
    const apply = () => {
      for (const [el, visible] of onScreen) {
        if (visible && !document.hidden) el.removeAttribute("data-glow-paused");
        else el.setAttribute("data-glow-paused", "");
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
      elements.forEach((el) => el.removeAttribute("data-glow-paused"));
    };
  }, []);

  return null;
}
