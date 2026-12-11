"use client";
import { useState } from "react";
import Image from "next/image";

// Shows /techs/<title>.png; falls back to an initials badge if that file doesn't exist.
export default function SkillIcon({ title: rawTitle }) {
  const title = String(rawTitle ?? "");
  const [failed, setFailed] = useState(!title);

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
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-100 text-xs font-semibold text-accent-700 dark:bg-accent-900/40 dark:text-accent-300"
      >
        {initials}
      </span>
    );
  }

  return (
    <Image
      src={`/techs/${title.toLowerCase()}.png`}
      alt=""
      width={36}
      height={36}
      onError={() => setFailed(true)}
      className="h-9 w-9 shrink-0 object-contain"
    />
  );
}
