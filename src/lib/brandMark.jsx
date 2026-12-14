import { readFile } from "node:fs/promises";
import path from "node:path";

// The site mark ("A · Teal tile"): a light J in Space Grotesk 700 on the accent tile. Drawn
// by src/app/icon.jsx and src/app/apple-icon.jsx. favicon.ico is a static copy of the 16 and
// 32 px renders, so redraw it if this changes. Colours are the light Sage tokens.
export const tileColor = "#0f766e";
export const letterColor = "#f7fffb";

const FONT_PATH = path.join(process.cwd(), "src/app/_fonts/space-grotesk-latin-700.woff");

// ImageResponse options for a square mark: its size plus the heading font, which Satori
// needs as raw font data.
export async function markOptions(px) {
  const data = await readFile(FONT_PATH);
  return {
    width: px,
    height: px,
    fonts: [{ name: "Space Grotesk", data, weight: 700, style: "normal" }],
  };
}

// `rounded` gives the tile its 24% corners; the apple icon is full-bleed because iOS masks it.
export function BrandMark({ px, rounded = true }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: tileColor,
        borderRadius: rounded ? Math.round(px * 0.24) : 0,
        color: letterColor,
        fontFamily: "Space Grotesk",
        fontWeight: 700,
        fontSize: Math.round(px * 0.64),
        lineHeight: 1,
      }}
    >
      J
    </div>
  );
}
