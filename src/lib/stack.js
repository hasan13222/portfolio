// Pure helpers for the sticky card stack (src/components/sections/CardStack.jsx). Card i pins at
// stickyTop(i) = top + i × gap. Each later card slides up over it; the more cards cover it, the
// smaller and darker it gets, so the stack reads as layers going back.

export const STACK = {
  scaleStep: 0.03, // each card on top shrinks the one below by 3%: 1, 0.97, 0.94, 0.91 ...
  minScale: 0.88,
  dimStep: 0.05, // and darkens it by 5% (an overlay, so the card stays opaque)
  maxDim: 0.15,
  margin: 16, // room the pinned stack keeps below it inside the viewport
  dwell: 0.3, // pause before the next card covers a shifted card, × viewport height
};

const clamp01 = (value) => Math.min(1, Math.max(0, value));

// Where card i pins, in px from the viewport top.
export function stickyTop(index, top, gap) {
  return top + index * gap;
}

// How far card i (its top now at `cardTop`) has slid over card i - 1, from 0 to 1. It starts
// covering once its top passes the bottom of the pinned card below (prevTop + height), and is done
// when it reaches its own pin (ownTop).
export function coverProgress(cardTop, prevTop, ownTop, height) {
  const start = prevTop + height;
  if (start <= ownTop) return cardTop <= ownTop ? 1 : 0;
  return clamp01((start - cardTop) / (start - ownTop));
}

// Scale and dim for every card from the cards' current tops: a card's depth is the sum of the
// cover progress of every card after it, so it eases from one step to the next as you scroll and
// runs back the same way. The last card is never covered and keeps scale 1.
export function stackFrame(cardTops, top, gap, height) {
  const n = cardTops.length;
  const progress = cardTops.map((cardTop, i) =>
    i === 0 ? 0 : coverProgress(cardTop, stickyTop(i - 1, top, gap), stickyTop(i, top, gap), height)
  );
  const frame = new Array(n);
  let depth = 0;
  for (let i = n - 1; i >= 0; i -= 1) {
    frame[i] = {
      depth,
      scale: Math.max(STACK.minScale, 1 - STACK.scaleStep * depth),
      dim: Math.min(STACK.maxDim, STACK.dimStep * depth),
    };
    depth += progress[i];
  }
  return frame;
}

// How far the whole stack moves up so it fits the viewport: 0 when the last card's pin plus a
// card and the margin fits, else the overflow. Shifted, every card still pins with its bottom in
// view (the last exactly at viewport bottom − margin), its top under the navbar or above the
// viewport, so you read it as it scrolls in, and its buttons stay in view while it's pinned.
export function stackShift(count, height, top, gap, viewportHeight) {
  return Math.max(0, stickyTop(count - 1, top, gap) + height + STACK.margin - viewportHeight);
}

// Extra scroll between cards when the stack is shifted, as a share of the viewport height: the
// pinned card holds still with its bottom in view for that long before the next card covers it.
// Unshifted, a card is in full view as it rises to its pin, so no pause is needed.
export function stackDwell(shift, viewportHeight) {
  return shift > 0 ? Math.round(viewportHeight * STACK.dwell) : 0;
}

// The scroll position at which card i sits on top, uncovered: the next card's top is exactly at
// card i's bottom. `nextFlowTop` is the next card's top in the document (its unstuck place).
export function uncoverScrollY(nextFlowTop, ownTop, height) {
  return nextFlowTop - ownTop - height;
}
