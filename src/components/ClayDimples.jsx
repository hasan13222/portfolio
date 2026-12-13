"use client";
import { useEffect } from "react";

// At most this many dimples exist at once; a new one replaces the oldest.
export const MAX_DIMPLES = 6;
// A press that moves further than this before release was a drag (selecting text), not a click.
const DRAG_PX = 4;
// Where a click leaves no dimple: pictures, fields, teal fills (which already press into the
// accent), anything that opts out, and controls the visitor is typing into. Text is skipped too,
// by position (isOverText).
const SKIP = "img, svg image, input, textarea, select, [contenteditable], .bg-accent, [data-no-dimple]";

export function shouldDimple(target) {
  return target instanceof Element && !target.closest(SKIP);
}

// The dimple's radius in px (.clay-dimple in globals.css), and how far from the press point ink
// is checked: the disc widens to 110% as it fades.
const RADIUS = 14;
const INK_REACH = 15;

// Whether (x, y) lands on a character of text. Text is ink on the clay, not clay: a dimple there
// would shade the letters, so the press makes none (a control still presses in as usual).
export function isOverText(x, y, doc = document) {
  let node;
  let offset;
  if (typeof doc.caretPositionFromPoint === "function") {
    const position = doc.caretPositionFromPoint(x, y);
    node = position?.offsetNode;
    offset = position?.offset;
  } else if (typeof doc.caretRangeFromPoint === "function") {
    const range = doc.caretRangeFromPoint(x, y);
    node = range?.startContainer;
    offset = range?.startOffset;
  }
  if (!node || node.nodeType !== Node.TEXT_NODE) return false;
  // The caret sits between characters, so test the one on each side of it.
  const range = doc.createRange();
  for (const i of [offset - 1, offset]) {
    if (i < 0 || i >= node.length) continue;
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    for (const r of range.getClientRects()) {
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true;
    }
  }
  return false;
}

// The clay gives: a click leaves a shallow dimple at the exact point of the press, which fills
// back in (keyframe `clay-dimple` in globals.css). A mouse or pen makes it on press; a touch makes
// it on tap, so a swipe leaves nothing. A press on a letter leaves none. Keyboard activation has no point to press, so it makes
// none. Dimples are drawn in clipped layers with pointer-events off, so they never change layout,
// steal a click or show a scrollbar. Inside the open project dialog, which sits in the browser's
// top layer, they go in a layer inside the dialog.
// Whether the dimple's disc around (x, y) would touch a letter, an icon or a picture: they sit
// on the clay, so a dent there would shade them. Checks the centre and eight points on the disc's edge.
export function nearInk(x, y, doc = document) {
  const points = [[0, 0]];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    points.push([Math.round(Math.cos(a) * INK_REACH), Math.round(Math.sin(a) * INK_REACH)]);
  }
  return points.some(([dx, dy]) => {
    if (isOverText(x + dx, y + dy, doc)) return true;
    const el = typeof doc.elementFromPoint === "function" ? doc.elementFromPoint(x + dx, y + dy) : null;
    return Boolean(el?.closest("svg, img"));
  });
}

// The raised or inset surfaces a dimple can be pressed into: controls, cards (and the dialog),
// tiles and the nav bar.
const SURFACE = ".clay-press, .rounded-card, .rounded-tile, .rounded-bar";

// A dimple stays inside the surface it was pressed into: clip the disc to that surface's rounded
// box (a path in the dimple's own coordinates), so it never straddles the edge onto other clay.
export function clipToSurface(dimple, target, x, y) {
  const control = target.closest(SURFACE);
  if (!control) return;
  const r = control.getBoundingClientRect();
  const inside =
    x - RADIUS >= r.left && x + RADIUS <= r.right && y - RADIUS >= r.top && y + RADIUS <= r.bottom;
  if (inside) return;
  const l = round(r.left - (x - RADIUS));
  const t = round(r.top - (y - RADIUS));
  const w = round(r.width);
  const h = round(r.height);
  const rad = round(Math.min(parseFloat(getComputedStyle(control).borderTopLeftRadius) || 0, w / 2, h / 2));
  dimple.style.clipPath =
    `path("M ${l + rad} ${t} H ${l + w - rad} A ${rad} ${rad} 0 0 1 ${l + w} ${t + rad} ` +
    `V ${t + h - rad} A ${rad} ${rad} 0 0 1 ${l + w - rad} ${t + h} H ${l + rad} ` +
    `A ${rad} ${rad} 0 0 1 ${l} ${t + h - rad} V ${t + rad} A ${rad} ${rad} 0 0 1 ${l + rad} ${t} Z")`;
}

const round = (n) => Math.round(n * 10) / 10;

export default function ClayDimples() {
  useEffect(() => {
    const live = [];
    let pageLayer = null;
    let pending = null; // the current mouse press: its dimple and start point

    const layerFor = (target) => {
      const dialog = target.closest("dialog[open]");
      if (dialog) {
        let layer = dialog.querySelector(":scope > .clay-dimple-layer");
        if (!layer) {
          layer = document.createElement("div");
          layer.className = "clay-dimple-layer clay-dimple-layer-local";
          layer.setAttribute("aria-hidden", "true");
          dialog.append(layer);
        }
        return { layer, origin: dialog.getBoundingClientRect() };
      }
      if (!pageLayer) {
        pageLayer = document.createElement("div");
        pageLayer.className = "clay-dimple-layer";
        pageLayer.setAttribute("aria-hidden", "true");
        document.body.append(pageLayer);
      }
      return { layer: pageLayer, origin: { left: 0, top: 0 } };
    };

    const remove = (dimple) => {
      const i = live.indexOf(dimple);
      if (i >= 0) live.splice(i, 1);
      dimple.remove();
    };

    const press = (target, x, y) => {
      // The dialog's own box outside its panel is the backdrop: that click closes it.
      const dialog = target instanceof Element && target.matches("dialog") ? target : null;
      if (dialog) {
        const r = dialog.getBoundingClientRect();
        if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
      }
      // Clicks on the window's scrollbar land on <html> beyond its client area.
      if (x >= document.documentElement.clientWidth) return null;
      if (!shouldDimple(target) || nearInk(x, y)) return null;

      const { layer, origin } = layerFor(target);
      const dimple = document.createElement("span");
      dimple.className = "clay-dimple";
      dimple.style.left = `${x - origin.left}px`;
      dimple.style.top = `${y - origin.top}px`;
      clipToSurface(dimple, target, x, y);
      dimple.addEventListener("animationend", () => remove(dimple), { once: true });
      layer.append(dimple);
      live.push(dimple);
      while (live.length > MAX_DIMPLES) remove(live[0]);
      return dimple;
    };

    const onPointerDown = (e) => {
      if (e.pointerType === "touch") return; // touch dimples on tap, in onClick
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const dimple = press(e.target, e.clientX, e.clientY);
      pending = dimple && { dimple, x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e) => {
      if (!pending) return;
      if (Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > DRAG_PX) {
        remove(pending.dimple); // a drag, such as selecting text
        pending = null;
      }
    };
    const onPointerUp = () => {
      pending = null;
    };
    let lastPointer = "";
    const onAnyPointerDown = (e) => {
      lastPointer = e.pointerType;
    };
    const onClick = (e) => {
      // detail is 0 for keyboard activation, which has no point to press.
      if (lastPointer !== "touch" || e.detail === 0) return;
      press(e.target, e.clientX, e.clientY);
    };

    document.addEventListener("pointerdown", onAnyPointerDown, true);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("pointerdown", onAnyPointerDown, true);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("click", onClick);
      [...live].forEach(remove);
      pageLayer?.remove();
      document.querySelectorAll(".clay-dimple-layer").forEach((layer) => layer.remove());
    };
  }, []);

  return null;
}
