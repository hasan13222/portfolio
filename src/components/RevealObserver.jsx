"use client";
import { useEffect } from "react";
import { LIVE_CLASS, READY_CLASS, REVEAL_OPTIONS } from "@/lib/reveal";

// Reveals each section's clay as it scrolls into view: Projects cards, the About cards and their
// timeline tiles, and the Skills card and chips (`[data-reveal]`). The outermost revealed element
// is watched; when it enters, it and every [data-reveal] inside it get `data-revealed`, and
// globals.css plays their entrances, staggered by --reveal-i. Each plays once.
// Elements added later (streamed HTML) are picked up too.
// Only runs where the boot script in layout.js set `reveal-ready`; anywhere else nothing is hidden.
export default function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains(READY_CLASS)) return undefined;
    root.classList.add(LIVE_CLASS);

    const reveal = (el) => {
      for (const node of [el, ...el.querySelectorAll("[data-reveal]")]) node.setAttribute("data-revealed", "");
    };

    let observer;
    let added;
    const watch = (scope) => {
      const nodes = scope.matches?.("[data-reveal]") ? [scope] : [];
      nodes.push(...scope.querySelectorAll("[data-reveal]"));
      for (const el of nodes) {
        if (el.hasAttribute("data-revealed")) continue;
        const outer = el.parentElement?.closest("[data-reveal]");
        if (!outer) observer.observe(el);
        // Added inside a section that is already revealed: show it now, never leave it hidden.
        else if (outer.hasAttribute("data-revealed")) el.setAttribute("data-revealed", "");
      }
    };
    try {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      }, REVEAL_OPTIONS);
      watch(document.body);
      added = new MutationObserver((records) => {
        for (const record of records) {
          for (const node of record.addedNodes) if (node instanceof Element) watch(node);
        }
      });
      added.observe(document.body, { childList: true, subtree: true });
    } catch {
      // Something went wrong: show everything rather than leave sections hidden.
      root.classList.remove(READY_CLASS);
    }

    return () => {
      observer?.disconnect();
      added?.disconnect();
    };
  }, []);

  return null;
}
