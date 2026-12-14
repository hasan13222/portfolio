// Scroll reveal (src/components/RevealObserver.jsx, `[data-reveal]` in globals.css).
//
// Sections start hidden only once this script has put `reveal-ready` on <html>, before the first
// paint, so the page never flashes visible then hidden. It does that only where the reveal can
// run: IntersectionObserver exists and reduced motion is off. Without JavaScript nothing hides.
// If RevealObserver hasn't started (marked by `reveal-live`) within REVEAL_FAILSAFE_MS, for
// example because hydration failed, the class comes off and every section shows.
export const READY_CLASS = "reveal-ready";
export const LIVE_CLASS = "reveal-live";
export const REVEAL_FAILSAFE_MS = 4000;
export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

export const REVEAL_BOOT = `(function(){try{var d=document.documentElement;if(!("IntersectionObserver" in window)||!window.matchMedia||window.matchMedia("${REDUCED_QUERY}").matches)return;d.classList.add("${READY_CLASS}");setTimeout(function(){if(!d.classList.contains("${LIVE_CLASS}"))d.classList.remove("${READY_CLASS}")},${REVEAL_FAILSAFE_MS})}catch(e){}})();`;

// Where a revealed element starts: just before its top crosses the lower 12% of the viewport.
// Threshold 0, so a section taller than the viewport still reveals.
export const REVEAL_OPTIONS = { rootMargin: "0px 0px -12% 0px", threshold: 0 };

// The inline style that sets an element's place in its stagger.
export function revealIndex(index) {
  return { "--reveal-i": index };
}
