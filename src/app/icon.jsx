import { ImageResponse } from "next/server";
import { BrandMark, markOptions } from "@/lib/brandMark";

// The browser-tab icon, prerendered at build. favicon.ico is the fallback for old browsers.
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default async function Icon() {
  return new ImageResponse(<BrandMark px={size.width} />, await markOptions(size.width));
}
