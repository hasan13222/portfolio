"use client";
import { useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import { CARDS_SCOPE, withViewTransition } from "@/lib/motion";
import { FILTER_EVENT, usesSkill } from "@/lib/skills";
import { raisedPill } from "@/lib/ui";
import ProjectCard from "./ProjectCard";

// How many cards a phone shows before "Show more": the flagship plus three.
const PHONE_LIMIT = 4;

// Each card's place in the scroll-reveal stagger: the full-width flagship first, then the two cards
// of each row 90ms apart. Null once the grid has been filtered or expanded.
export function revealOrder(index, touched) {
  if (touched) return null;
  return index === 0 ? 0 : (index - 1) % 2;
}

// The first project is the flagship and gets a full-width card. A skill chip can narrow the
// grid to the projects built with that skill; "Show all projects" undoes it. On phones the
// list stops after PHONE_LIMIT cards until the visitor asks for the rest.
export default function ProjectGrid({ projects }) {
  const [skill, setSkill] = useState(null);
  const [expanded, setExpanded] = useState(false);
  // Once the visitor filters or expands the grid, cards stop waiting to be revealed, for good:
  // View Transitions animate those changes, and a newly shown card should never start hidden.
  const [touched, setTouched] = useState(false);
  const gridRef = useRef(null);
  const firstRevealed = useRef(-1);

  // The "Show more" button disappears once clicked, so move focus to the first card it revealed
  // rather than letting it fall back to the top of the page.
  useEffect(() => {
    if (firstRevealed.current < 0) return;
    // The card's title is its first h3; the details dialog inside the card has its own.
    gridRef.current?.querySelectorAll(":scope > article")[firstRevealed.current]?.querySelector("h3")?.focus();
    firstRevealed.current = -1;
  }, [expanded]);

  useEffect(() => {
    const onFilter = (e) => {
      setTouched(true);
      setSkill(e.detail || null);
    };
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => window.removeEventListener(FILTER_EVENT, onFilter);
  }, []);

  const shown = skill ? projects.filter((project) => usesSkill(project, skill)) : projects;
  const hiddenCount = expanded ? 0 : Math.max(0, shown.length - PHONE_LIMIT);

  return (
    <>
      {skill && (
        <div className="mb-8 flex flex-wrap items-center gap-4" role="status">
          <p className="text-muted">
            Showing {shown.length} {shown.length === 1 ? "project" : "projects"} built with{" "}
            <span className="font-semibold text-ink">{skill}</span>
          </p>
          {/* The grid is in view here, so the cards glide back into the full layout. A chip's filter
              isn't animated: the grid is off screen when it applies. */}
          <button type="button" onClick={() => withViewTransition(() => setSkill(null), CARDS_SCOPE)} className={`${raisedPill} min-h-11 px-4 text-sm`}>
            <FiX aria-hidden="true" /> Show all projects
          </button>
        </div>
      )}
      <div ref={gridRef} className="grid gap-10 sm:grid-cols-2 sm:gap-8">
        {shown.map((project, index) => (
          <ProjectCard
            key={project._id}
            project={project}
            featured={!skill && index === 0}
            hiddenOnPhone={!expanded && index >= PHONE_LIMIT}
            reveal={revealOrder(index, touched)}
          />
        ))}
      </div>
      {hiddenCount > 0 && (
        <div className="mt-10 flex justify-center sm:hidden">
          <button
            type="button"
            onClick={() => {
              firstRevealed.current = PHONE_LIMIT;
              withViewTransition(() => {
                setTouched(true);
                setExpanded(true);
              }, CARDS_SCOPE);
            }}
            className={`${raisedPill} min-h-11 px-6 text-sm`}>
            Show {hiddenCount} more {hiddenCount === 1 ? "project" : "projects"}
          </button>
        </div>
      )}
    </>
  );
}
