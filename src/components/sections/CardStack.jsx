"use client";
import { useEffect, useRef } from "react";
import { stackDwell, stackFrame, stackShift, stickyTop, uncoverScrollY } from "@/lib/stack";

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

// One card in the stack. The wrapper is what sticks (to its own top, a step lower than the card
// before it); the scaler inside shrinks the card from its top edge as later cards cover it; the
// overlay darkens it without making it see-through. Pinned only while the stack is on.
export function StackItem({ index, className = "", children }) {
  return (
    <div
      data-stack-item=""
      className={`[top:calc(var(--stack-top)+var(--i)*var(--stack-gap))] group-data-[stack=on]/stack:sticky ${className}`}
      style={{ "--i": index, zIndex: index + 1 }}
    >
      <div data-stack-scale="" className="relative flex min-h-[var(--stack-h,0px)] origin-top flex-col [&>*:first-child]:flex-1">
        {children}
        <div data-stack-dim="" aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-card bg-black opacity-0" />
      </div>
    </div>
  );
}

// A vertical list of cards that, as you scroll, pin one on top of another: each next card slides
// up over the last, which stays pinned a few px higher, shrinks and dims, so the stack shows the
// top edges of the cards behind. Pure scroll position drives it (no timers, no React state), so it
// runs back the same way and the whole stack scrolls off with the section after the last card.
//
// The stack is on when motion is allowed and there are at least two cards; otherwise the cards
// are a plain list (data-stack="off"). In a viewport too short for the whole pinned stack, the
// stack pins higher (stackShift) and pauses between cards (stackDwell), so every card is read
// as it scrolls in and pins with its bottom, and its buttons, in view.
export default function CardStack({ children }) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const reduce = window.matchMedia?.(REDUCE_QUERY);

    let items = [];
    let height = 0;
    let top = 0;
    let gap = 0;
    let rowGap = 0;
    let dwell = 0;
    let frameId = 0;
    let on = false;

    const style = (el, transform, dim) => {
      const scaler = el.firstElementChild;
      if (!scaler) return;
      scaler.style.transform = transform;
      const overlay = scaler.querySelector(":scope > [data-stack-dim]");
      if (overlay) overlay.style.opacity = dim;
    };

    const update = () => {
      frameId = 0;
      if (!on) return;
      const box = root.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return; // off screen: leave the last frame
      const frame = stackFrame(items.map((el) => el.getBoundingClientRect().top), top, gap, height);
      items.forEach((el, i) => {
        const { scale, dim } = frame[i];
        style(el, scale < 1 ? `scale(${scale})` : "", dim ? String(dim) : "");
      });
    };
    const schedule = () => {
      if (!frameId) frameId = window.requestAnimationFrame(update);
    };

    // Layout reads, on resize and content changes only: which cards show, their natural height
    // (all cards take the tallest, so a card always covers the one below), and the pin offsets.
    const measure = () => {
      items = [...root.querySelectorAll(":scope > [data-stack-item]")].filter((el) => el.getClientRects().length);
      root.style.removeProperty("--stack-top"); // read the breakpoint's own value, not last shift's
      const css = window.getComputedStyle(root);
      top = parseFloat(css.getPropertyValue("--stack-top")) || 0;
      gap = parseFloat(css.getPropertyValue("--stack-gap")) || 0;
      rowGap = parseFloat(css.rowGap) || 0;
      root.style.removeProperty("--stack-h");
      height = Math.max(0, ...items.map((el) => el.firstElementChild?.offsetHeight ?? 0));
      on = !reduce?.matches && items.length > 1 && height > 0;
      // Too tall for the viewport, the whole stack pins higher by the overflow, so each card pins
      // with its bottom in view, and holds a while before the next card covers it.
      const shift = on ? stackShift(items.length, height, top, gap, window.innerHeight) : 0;
      dwell = stackDwell(shift, window.innerHeight);
      top -= shift;
      root.dataset.stack = on ? "on" : "off";
      if (on) root.style.setProperty("--stack-h", `${height}px`);
      if (shift) root.style.setProperty("--stack-top", `${top}px`);
      root.querySelectorAll(":scope > [data-stack-item]").forEach((el) => {
        el.style.removeProperty("padding-bottom");
        el.style.removeProperty("margin-top");
        if (!on) style(el, "", "");
      });
      // A sticky card can't pass its container's bottom edge. Padding each card so every pinned
      // card ends on the same line makes them all meet that edge together, so the stack leaves as
      // one, keeping its steps (unpadded, they would bunch into one as the section left). The
      // next card's negative top margin cancels the padding, so the list's spacing doesn't change
      // (beyond the dwell, which spaces the cards out only while the stack is shifted).
      if (on) {
        const pad = (i) => (items.length - 1 - i) * gap;
        items.forEach((el, i) => {
          el.style.paddingBottom = `${pad(i)}px`;
          if (i > 0) el.style.marginTop = `${dwell - pad(i - 1)}px`;
        });
      }
      schedule();
    };

    // A keyboard user tabbing into a covered card would focus a control hidden behind the cards on
    // top of it: scroll back until that card is the one on top. Checked a frame later, once the
    // browser's own scroll to the focused control (which doesn't know about the cards on top) is done.
    const uncover = (focused) => {
      if (!on) return;
      const i = items.findIndex((el) => el.contains(focused));
      if (i < 0 || i === items.length - 1) return;
      const next = items[i + 1].getBoundingClientRect().top;
      if (next >= stickyTop(i, top, gap) + height) return; // not covered
      const rootTop = root.getBoundingClientRect().top + window.scrollY;
      const target = uncoverScrollY(rootTop + (i + 1) * (height + rowGap + dwell), stickyTop(i, top, gap), height);
      if (target < window.scrollY) window.scrollTo({ top: target, behavior: "instant" });
    };
    const onFocusIn = (e) => {
      if (on) window.requestAnimationFrame(() => uncover(e.target));
    };

    measure();
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resizeObserver?.observe(root);
    // Filtering changes which cards there are ("Show more" changes the height, which the
    // ResizeObserver sees).
    const mutationObserver = typeof MutationObserver === "undefined" ? null : new MutationObserver(measure);
    mutationObserver?.observe(root, { childList: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    reduce?.addEventListener?.("change", measure);
    root.addEventListener("focusin", onFocusIn);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      reduce?.removeEventListener?.("change", measure);
      root.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-stack="off"
      className="group/stack mx-auto flex max-w-2xl flex-col gap-10 [--stack-gap:10px] [--stack-top:84px] sm:[--stack-gap:14px] sm:[--stack-top:96px] lg:max-w-none lg:gap-16"
    >
      {children}
    </div>
  );
}
