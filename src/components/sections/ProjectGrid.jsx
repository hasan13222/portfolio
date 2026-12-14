"use client";
import { useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import { CARDS_SCOPE, withViewTransition } from "@/lib/motion";
import { FILTER_EVENT, usesSkill } from "@/lib/skills";
import { raisedPill } from "@/lib/ui";
import CardStack, { StackItem } from "./CardStack";
import ProjectCard from "./ProjectCard";

// How many cards a phone shows before "Show more": the flagship plus three.
const PHONE_LIMIT = 4;

// Each card's place in the scroll-reveal stagger. The cards are one column and each rises in
// on its own as it scrolls into view, so none waits on another. Null once the list has been
// filtered or expanded.
export function revealOrder(index, touched) {
  return touched ? null : 0;
}

// The first project is the flagship. The cards are a sticky stack (CardStack): each slides up
// over the one before as you scroll. A skill chip can narrow the
// list to the projects built with that skill; "Show all projects" undoes it. On phones the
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
    gridRef.current?.querySelectorAll("[data-vt-card]")[firstRevealed.current]?.querySelector("h3")?.focus();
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
      <div ref={gridRef}>
        <CardStack>
          {shown.map((project, index) => (
            <StackItem key={project._id} index={index} className={!expanded && index >= PHONE_LIMIT ? "max-sm:hidden" : ""}>
              <ProjectCard project={project} featured={!skill && index === 0} reveal={revealOrder(index, touched)} />
            </StackItem>
          ))}
        </CardStack>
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
