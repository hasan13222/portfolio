"use client";
import { ThemeProvider } from "next-themes";
import ClayDimples from "./ClayDimples";
import GlowPause from "./GlowPause";
import PointerLight from "./PointerLight";

export default function Providers({ children }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <PointerLight />
      <ClayDimples />
      <GlowPause />
      {children}
    </ThemeProvider>
  );
}
