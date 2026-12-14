import { ImageResponse } from "next/server";
import { BrandMark, markOptions } from "@/lib/brandMark";

// The iOS home-screen icon. It is square and full-bleed because iOS rounds the corners itself.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  return new ImageResponse(<BrandMark px={size.width} rounded={false} />, await markOptions(size.width));
}
