"use client";
import { useEffect, useRef, useState } from "react";
import { FiDownload, FiMenu, FiX } from "react-icons/fi";
import ThemeToggle from "./ThemeToggle";
import { cvLabel, cvPath, navLinks, siteName } from "@/lib/site";

// Tracks which section is in the reading band near the top of the viewport.
function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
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
  const isContact = (href) => href === "#contact";

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-950/80"
    >
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6" aria-label="Main">
        <a href="#top" className="text-lg font-semibold tracking-tight" onClick={close}>
          {siteName}
          <span className="text-accent-500">.</span>
        </a>

        <div className="flex items-center gap-1">
          <ul className="hidden items-center gap-1 sm:flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={isActive(link.href) ? "location" : undefined}
                  className={
                    isContact(link.href)
                      ? "ml-1 rounded-full bg-accent-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-accent-700"
                      : `rounded-md px-3 py-2 text-sm transition hover:text-zinc-900 dark:hover:text-zinc-100 ${
                          isActive(link.href)
                            ? "font-medium text-zinc-900 dark:text-zinc-100"
                            : "text-zinc-600 dark:text-zinc-400"
                        }`
                  }
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={cvPath}
            download
            className="hidden items-center gap-1.5 rounded-md px-3 py-2 text-sm text-zinc-600 transition hover:text-zinc-900 sm:inline-flex dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <FiDownload aria-hidden="true" /> CV
          </a>
          <ThemeToggle />
          <button
            ref={buttonRef}
            type="button"
            className="rounded-md p-2 text-zinc-600 sm:hidden dark:text-zinc-400"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <ul ref={menuRef} id="mobile-menu" className="border-t border-zinc-200 px-6 py-2 sm:hidden dark:border-zinc-800">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={close}
                aria-current={isActive(link.href) ? "location" : undefined}
                className={`block py-3 ${
                  isActive(link.href) ? "font-medium text-zinc-900 dark:text-zinc-100" : "text-zinc-700 dark:text-zinc-300"
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href={cvPath}
              download
              onClick={close}
              className="flex items-center gap-2 py-3 text-zinc-700 dark:text-zinc-300"
            >
              <FiDownload aria-hidden="true" /> {cvLabel}
            </a>
          </li>
        </ul>
      )}
    </header>
  );
}
