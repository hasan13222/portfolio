"use client";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { FiMoon, FiSun } from "react-icons/fi";
import Tooltip from "@/components/Tooltip";
import { withViewTransition } from "@/lib/motion";
import { raisedCircle } from "@/lib/ui";

export default function ThemeToggle() {
  const { resolvedTheme, systemTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";
  const next = isDark ? "light" : "dark";
  // Choosing the theme the device already uses hands control back to the device setting.
  // The switch crossfades the whole page rather than snapping every token at once.
  const choose = () => withViewTransition(() => setTheme(next === systemTheme ? "system" : next));

  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        onClick={choose}
        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
        className={`${raisedCircle} h-11 w-11`}
      >
        {/* Render a fixed-size placeholder until mounted to avoid a hydration mismatch. */}
        {mounted ? (isDark ? <FiSun size={17} /> : <FiMoon size={17} />) : <span className="block h-[17px] w-[17px]" />}
      </button>
      <Tooltip label={isDark ? "Light theme" : "Dark theme"} />
    </span>
  );
}
