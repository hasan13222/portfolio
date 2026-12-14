"use client";
import { useRef } from "react";
import { LIGHT_QUERY } from "@/lib/pointer";
import { FILTER_EVENT } from "@/lib/skills";
import { liftChip } from "@/lib/ui";
import SkillIcon from "./SkillIcon";

// How far a chip tilts toward the mouse, in degrees, at its edges.
export const MAX_TILT = 10;

// The tilt for a pointer at (x, y) over a chip's box: the face turns to look at the pointer.
// Returns degrees for rotateY (rx, from left-right) and rotateX (ry, from top-bottom).
export function tiltFor(x, y, rect) {
  if (!rect.width || !rect.height) return { rx: 0, ry: 0 };
  const clamp = (v) => Math.max(-1, Math.min(1, v));
  const nx = clamp(((x - rect.left) / rect.width) * 2 - 1);
  const ny = clamp(((y - rect.top) / rect.height) * 2 - 1);
  const round = (v) => Math.round(v * 10) / 10 || 0;
  return { rx: round(nx * MAX_TILT), ry: round(-ny * MAX_TILT) };
}

// A skill that some project lists in its stack is a raised link: it jumps to Projects and shows
// only those projects. A skill no project lists is a plain label sunk into the clay, so nothing
// looks pressable that isn't. Both lift out of the clay on hover and tilt toward the mouse
// (.clay-lift in globals.css) and take the hand pointer.
export default function SkillChip({ skill, count }) {
  const face = useRef(null);

  const tilt = (e) => {
    if (e.pointerType !== "mouse" || !window.matchMedia?.(LIGHT_QUERY).matches) return;
    const { rx, ry } = tiltFor(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
    face.current?.style.setProperty("--rx", `${rx}deg`);
    face.current?.style.setProperty("--ry", `${ry}deg`);
  };
  const untilt = () => {
    face.current?.style.removeProperty("--rx");
    face.current?.style.removeProperty("--ry");
  };
  const hover = { onPointerMove: tilt, onPointerLeave: untilt };

  const icon = (
    <span className="clay-lift-float">
      <SkillIcon title={skill.title} />
    </span>
  );

  if (!count) {
    return (
      <span className={`${liftChip.host} cursor-pointer`} {...hover}>
        <span ref={face} className={`${liftChip.face} ${liftChip.plain} gap-2.5 py-2 pl-2 pr-4`}>
          {icon}
          <span>{skill.label}</span>
        </span>
      </span>
    );
  }

  return (
    <a
      href="#projects"
      onClick={() => window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: skill.label }))}
      className={`${liftChip.host} cursor-pointer`}
      {...hover}
    >
      <span ref={face} className={`${liftChip.face} ${liftChip.linked} min-h-11 gap-2 py-1.5 pl-2 pr-3`}>
        {icon}
        <span>{skill.label}</span>
        <span className="clay-lift-float-sm rounded-full bg-accent px-2 py-0.5 text-xs tabular-nums text-white">
          {count}
        </span>
      </span>
      <span className="sr-only">
        {count === 1 ? "project" : "projects"} built with {skill.label}
      </span>
    </a>
  );
}
