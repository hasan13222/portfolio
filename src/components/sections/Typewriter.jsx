"use client";
import { useEffect, useRef, useState } from "react";
import { REDUCED_QUERY } from "@/lib/reveal";

// Timing, in ms. Typing is uneven on purpose, so it reads as a person: each key takes 55-125ms,
// a little longer after a space (finding the next word), with an occasional longer hesitation.
// Deleting is quicker and steadier, like holding backspace.
export const TYPE = {
  keyMin: 55,
  keySpread: 70,
  afterSpace: 120,
  hesitation: 260,
  hesitationChance: 0.08,
  deleteMin: 28,
  deleteSpread: 26,
  hold: 2000,
  gap: 380,
};

// How long until the next key, after typing `char`. `rand` returns 0-1 (Math.random in the page).
export function typeDelay(char, rand = Math.random) {
  let delay = TYPE.keyMin + rand() * TYPE.keySpread;
  if (char === " ") delay += TYPE.afterSpace;
  if (rand() < TYPE.hesitationChance) delay += TYPE.hesitation;
  return Math.round(delay);
}

export function deleteDelay(rand = Math.random) {
  return Math.round(TYPE.deleteMin + rand() * TYPE.deleteSpread);
}

// One keystroke of the loop. The state is the phrase index `i`, how many of its characters show
// (`n`) and the phase: typing, holding (the full phrase rests), deleting, or waiting (blank, before
// the next phrase). Returns the next state and how long to wait before the step after it.
export function step({ i, n, phase }, phrases, rand = Math.random) {
  const phrase = phrases[i];
  if (phase === "holding") return { state: { i, n, phase: "deleting" }, delay: deleteDelay(rand) };
  if (phase === "deleting") {
    if (n <= 1) return { state: { i, n: 0, phase: "waiting" }, delay: TYPE.gap };
    return { state: { i, n: n - 1, phase }, delay: deleteDelay(rand) };
  }
  if (phase === "waiting") {
    const next = (i + 1) % phrases.length;
    return step({ i: next, n: 0, phase: "typing" }, phrases, rand);
  }
  // typing
  const typed = n + 1;
  if (typed >= phrase.length) return { state: { i, n: phrase.length, phase: "holding" }, delay: TYPE.hold };
  return { state: { i, n: typed, phase }, delay: typeDelay(phrase[typed - 1], rand) };
}

const longestOf = (phrases) => phrases.reduce((a, b) => (b.length > a.length ? b : a), "");

// The hero's job title as a typewriter: it types and deletes each role in turn, with a teal caret
// that blinks while it rests and holds solid while it types. Screen readers get the roles once as
// plain text; the typing is hidden from them. The line reserves the longest role's width, so
// nothing around it moves. It starts on the first role, fully typed (that is also what shows
// without JavaScript and under reduced motion), and pauses while it is off screen or the tab is
// hidden (LoopPause sets data-loop-paused), while hovered, and while keyboard focus is in the hero.
export default function Typewriter({ phrases }) {
  const [state, setState] = useState({ i: 0, n: phrases[0].length, phase: "holding" });
  const root = useRef(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia?.(REDUCED_QUERY).matches) return undefined;

    let current = { i: 0, n: phrases[0].length, phase: "holding" };
    let timer = 0;
    let waiting = false;
    let hovered = false;
    let focused = false;
    const hero = el.closest("[data-hero]");

    const blocked = () => hovered || focused || el.hasAttribute("data-loop-paused");
    const tick = () => {
      if (blocked()) {
        waiting = true;
        return;
      }
      const { state: next, delay } = step(current, phrases);
      current = next;
      setState(next);
      timer = window.setTimeout(tick, delay);
    };
    const resume = () => {
      if (waiting && !blocked()) {
        waiting = false;
        tick();
      }
    };

    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
      resume();
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = (e) => {
      if (e.relatedTarget instanceof Node && hero.contains(e.relatedTarget)) return;
      focused = false;
      resume();
    };
    const paused = new MutationObserver(resume);
    paused.observe(el, { attributes: true, attributeFilter: ["data-loop-paused"] });
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    hero?.addEventListener("focusin", onFocusIn);
    hero?.addEventListener("focusout", onFocusOut);
    timer = window.setTimeout(tick, TYPE.hold);

    return () => {
      window.clearTimeout(timer);
      paused.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      hero?.removeEventListener("focusin", onFocusIn);
      hero?.removeEventListener("focusout", onFocusOut);
    };
  }, [phrases]);

  const typing = state.phase === "typing" || state.phase === "deleting";
  return (
    <span ref={root} data-loop="" data-typing={typing ? "" : undefined} className="typewriter">
      <span className="sr-only">{phrases.join(", ")}</span>
      <span aria-hidden="true" className="tw-box">
        <span className="tw-sizer">{longestOf(phrases)}</span>
        <span className="tw-line">
          <span className="tw-text">{phrases[state.i].slice(0, state.n)}</span>
          <span className="tw-caret" />
        </span>
      </span>
    </span>
  );
}
