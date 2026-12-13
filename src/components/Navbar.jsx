"use client";
import { useEffect, useRef, useState } from "react";
import { FiDownload, FiMenu, FiX } from "react-icons/fi";
import ThemeToggle from "./ThemeToggle";
import { cvLabel, cvPath, navLinks, siteName } from "@/lib/site";
import { raisedCircle, raisedPill } from "@/lib/ui";

// The current section is the last one whose top has passed the reading line, 30% down the
// viewport. Over the hero none is; at the very bottom of the page the last section is, even when
// it is too short to reach the line. One scroll handler decides all three cases, so they can't
// disagree mid-scroll (an IntersectionObserver only reports edges, and missed nav-click scrolls).
function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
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
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);
  return active;
}

const sectionIds = navLinks.map((link) => link.href.slice(1));

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds);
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

  // Nav pills sit flat on the bar, press in on hover; the current section is pressed into the accent.
  const linkClass = (href) =>
    `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-[box-shadow,background-color,color] duration-200 ${
      isActive(href)
        ? "bg-accent text-white shadow-pressed-accent"
        : "text-muted hover:text-ink hover:shadow-pressed active:shadow-pressed-deep"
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
            <ul className="hidden flex-wrap items-center gap-1 sm:flex">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={isActive(link.href) ? "location" : undefined}
                    className={linkClass(link.href)}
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
