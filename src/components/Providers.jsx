"use client";
import { ThemeProvider } from "next-themes";
import ClayCursor from "./ClayCursor";
import ClayDimples from "./ClayDimples";
import LoopPause from "./LoopPause";
import RevealObserver from "./RevealObserver";
import PointerLight from "./PointerLight";

export default function Providers({ children }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <PointerLight />
      <ClayDimples />
      <ClayCursor />
      <LoopPause />
      <RevealObserver />
      {children}
    </ThemeProvider>
  );
}
