"use client";
import { FILTER_EVENT } from "@/lib/skills";
import { raisedPill } from "@/lib/ui";
import SkillIcon from "./SkillIcon";

// A skill that some project lists in its stack is a raised link: it jumps to Projects and shows
// only those projects. A skill no project lists is a plain inset label, so nothing looks
// pressable that isn't.
export default function SkillChip({ skill, count }) {
  const content = (
    <>
      <SkillIcon title={skill.title} />
      <span>{skill.label}</span>
    </>
  );

  if (!count) {
    return (
      <span className="flex items-center gap-2.5 rounded-full py-2 pl-2 pr-4 text-sm font-semibold shadow-inset-sm">
        {content}
      </span>
    );
  }

  return (
    <a
      href="#projects"
      onClick={() => window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: skill.label }))}
      className={`${raisedPill} min-h-11 py-1.5 pl-2 pr-3 text-sm`}
    >
      {content}
      <span className="rounded-full bg-accent px-2 py-0.5 text-xs tabular-nums text-white">{count}</span>
      <span className="sr-only">
        {count === 1 ? "project" : "projects"} built with {skill.label}
      </span>
    </a>
  );
}
