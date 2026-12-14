"use client";
import { useState } from "react";
import Image from "next/image";
import { skillIconPath } from "@/lib/skills";

// Shows the skill's local icon (skillIconPath); falls back to an initials badge if that file doesn't exist.
export default function SkillIcon({ title: rawTitle }) {
  const title = String(rawTitle ?? "");
  const src = skillIconPath(title);
  const [failed, setFailed] = useState(!src);

  if (failed) {
    const initials = title
      .split(/[\s&.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("") || "?";
    return (
      <span
        aria-hidden="true"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-white"
      >
        {initials}
      </span>
    );
  }

  // On a light plate, so dark logos (Prisma, Node.js) and white-backed ones (Next.js) both read
  // in either theme.
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-plate">
      <Image
        src={src}
        alt=""
        width={20}
        height={20}
        onError={() => setFailed(true)}
        className="h-5 w-5 object-contain"
      />
    </span>
  );
}
