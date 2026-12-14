import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/server";
import { fullName, rolePhrases } from "@/lib/site";

// The link-preview card (og:image and twitter:image). Social sites want 1.91:1, so this
// is drawn at 1200×630 rather than reusing the near-square portrait. It is prerendered
// at build. Colours are the light Sage tokens from globals.css.
export const alt = `${fullName}, ${rolePhrases[0]}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const surface = "#dce6e1";
const shadeDark = "#afc1b9";
const shadeLight = "#f7fffb";
const ink = "#15302a";
const muted = "#40564d";
const accent = "#0f766e";

export default async function OpengraphImage() {
  const portrait = await readFile(path.join(process.cwd(), "public/images/jamil.jpg"));
  const portraitSrc = `data:image/jpeg;base64,${portrait.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 96px",
          background: surface,
          color: ink,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <div style={{ display: "flex", width: 72, height: 8, borderRadius: 4, background: accent, marginBottom: 36 }} />
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1 }}>{fullName}</div>
          <div style={{ fontSize: 40, color: accent, marginTop: 24 }}>{rolePhrases[0]}</div>
          <div style={{ fontSize: 30, color: muted, marginTop: 16 }}>{rolePhrases.slice(1).join(" · ")}</div>
        </div>
        <div
          style={{
            display: "flex",
            padding: 18,
            borderRadius: 9999,
            background: surface,
            boxShadow: `18px 18px 36px ${shadeDark}, -18px -18px 36px ${shadeLight}`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- Satori draws plain <img> */}
          <img src={portraitSrc} width={340} height={340} style={{ borderRadius: 9999, objectFit: "cover" }} />
        </div>
      </div>
    ),
    size,
  );
}
