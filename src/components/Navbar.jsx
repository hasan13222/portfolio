"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiDownload, FiMenu, FiX } from "react-icons/fi";
import ThemeToggle from "./ThemeToggle";
import { cvLabel, cvPath, navLinks, siteName } from "@/lib/site";
import { raisedCircle, raisedPill } from "@/lib/ui";

// The current section is the last one whose top has passed the reading line, 30% down the
// viewport. Over the hero none is; at the very bottom of the page the last section is, even when
// it is too short to reach the line. One scroll handler decides all three cases, so they can't
// disagree mid-scroll (an IntersectionObserver only reports edges, and missed nav-click scrolls).
//
// A click on an in-page link (the nav, the hero's links, the skip link) marks its target at once
// and holds it while the smooth scroll runs, released SETTLE_MS after the last scroll event, so
// the highlight glides straight to the destination instead of flashing through every section
// the page scrolls past.
export const SETTLE_MS = 160;

function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  useEffect(() => {
    let frame = 0;
    let held = false;
    let settle = 0;
    const update = () => {
      frame = 0;
      if (held) return;
      const line = window.innerHeight * 0.3;
      let current = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      if (current && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = ids[ids.length - 1];
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const release = () => {
      held = false;
      schedule();
    };
    const armRelease = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(release, SETTLE_MS);
    };
    const onScroll = () => {
      if (held) armRelease();
      else schedule();
    };
    const onClick = (e) => {
      const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      const id = link.getAttribute("href").slice(1);
      held = true;
      setActive(ids.includes(id) ? id : null);
      armRelease(); // also releases if the page was already there and never scrolls
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("click", onClick);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("click", onClick);
    };
  }, [ids]);
  return active;
}

// Where the sliding pill sits under the desktop links: the current link's box, measured, or
// hidden. A pill that was hidden appears in place (fading in) rather than sliding in from the left.
function usePill(listRef, active) {
  const [pill, setPill] = useState({ x: 0, w: 0, shown: false, glide: false });
  useLayoutEffect(() => {
    const measure = () => {
      const link = listRef.current?.querySelector("a[aria-current]");
      setPill((prev) =>
        link
          ? { x: link.offsetLeft, w: link.offsetWidth, shown: true, glide: prev.shown }
          : { ...prev, shown: false, glide: false }
      );
    };
    measure();
    // Link widths change when the web font loads or the window resizes.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (listRef.current) observer?.observe(listRef.current);
    return () => observer?.disconnect();
  }, [listRef, active]);
  return pill;
}

const sectionIds = navLinks.map((link) => link.href.slice(1));

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds);
  const listRef = useRef(null);
  const pill = usePill(listRef, active);
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);
  const close = () => setOpen(false);

  // While the mobile menu is open: focus its first link, close on Esc (returning focus to the
  // menu button) and close on a click outside the header.
  useEffect(() => {
    if (!open) return undefined;
    menuRef.current?.querySelector("a")?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e) => {
      if (!headerRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const isActive = (href) => active === href.slice(1);

  // Nav pills sit flat on the bar and press in on hover. The current section is pressed into the
  // accent: on the bar by one teal pill that glides from link to link beneath them (see usePill),
  // in the mobile menu by the link itself.
  const linkClass = (href, { glides = false } = {}) =>
    `relative inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium clay-press ${
      !isActive(href)
        ? "text-muted hover:text-ink hover:shadow-pressed active:shadow-pressed-deep"
        : glides
          ? // The text turns white as the gliding pill arrives under it, not before.
            "text-white delay-150 motion-reduce:delay-0"
          : "bg-accent text-white shadow-pressed-accent"
    }`;

  return (
    // Named for View Transitions, so it stays above project cards that glide beneath it.
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-surface px-3 pt-3 [view-transition-name:site-nav] sm:px-6 sm:pt-4"
    >
      <div className="mx-auto max-w-5xl rounded-bar bg-surface px-3 py-2 shadow-raised-lg sm:px-4">
        <nav className="flex flex-wrap items-center justify-between gap-2" aria-label="Main">
          <a
            href="#top"
            className="rounded-full px-3 py-2 font-display text-lg font-bold tracking-tight text-ink"
            onClick={close}
          >
            {siteName}
            <span className="text-accent-ink">.</span>
          </a>

          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <ul ref={listRef} className="relative hidden flex-wrap items-center gap-1 sm:flex">
              <li
                aria-hidden="true"
                data-nav-pill=""
                className={`pointer-events-none absolute inset-y-0 left-0 rounded-full bg-accent shadow-pressed-accent ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  pill.glide
                    ? "transition-[transform,width,opacity] duration-[420ms] motion-reduce:transition-opacity motion-reduce:duration-200"
                    : "transition-opacity duration-200"
                }`}
                style={{ transform: `translateX(${pill.x}px)`, width: pill.w, opacity: pill.shown ? 1 : 0 }}
              />
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={isActive(link.href) ? "location" : undefined}
                    className={linkClass(link.href, { glides: true })}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href={cvPath} download className={`${raisedPill} hidden min-h-11 px-4 text-sm sm:inline-flex`}>
              <FiDownload aria-hidden="true" /> CV
            </a>
            <ThemeToggle />
            <button
              ref={buttonRef}
              type="button"
              className={`${raisedCircle} h-11 w-11 sm:hidden`}
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <FiX size={18} /> : <FiMenu size={18} />}
            </button>
          </div>
        </nav>

        {open && (
          // The bar grows open (rows 0fr to 1fr) instead of jumping, so the page eases down with it.
          // The list clips only while it unrolls, so the CV pill's shadow isn't cut off afterwards.
          <div className="grid animate-unroll grid-rows-[1fr] motion-reduce:animate-fade sm:hidden">
            <ul
              ref={menuRef}
              id="mobile-menu"
              className="flex min-h-0 animate-clip flex-wrap gap-2 px-1 pb-2 pt-3 motion-reduce:animate-none"
            >
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={close}
                    aria-current={isActive(link.href) ? "location" : undefined}
                    className={linkClass(link.href)}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={cvPath} download onClick={close} className={`${raisedPill} min-h-11 px-4 text-sm`}>
                  <FiDownload aria-hidden="true" /> {cvLabel}
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
