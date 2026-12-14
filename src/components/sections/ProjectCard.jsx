"use client";
import { useId, useRef } from "react";
import Image from "next/image";
import { FiArrowUpRight, FiChevronRight, FiGithub, FiX } from "react-icons/fi";
import { projectTransitionName } from "@/lib/motion";
import { revealIndex } from "@/lib/reveal";
import { LIGHT_QUERY } from "@/lib/pointer";
import { newTabNote } from "@/lib/site";
import { parseStack } from "@/lib/skills";
import { accentPill, card, raisedCircle, raisedPill } from "@/lib/ui";

const size = "min-h-11 px-4 text-sm";

// Features arrive as one string separated by "_b".
export function parseFeatures(features) {
  return typeof features === "string" ? features.split("_b").map((f) => f.trim()).filter(Boolean) : [];
}

export { parseStack };

// Where a pointer at (x, y) sits inside a box, as object-position percentages (0% is the
// left or top edge, 100% the right or bottom), rounded to 0.1%.
export function panPosition(x, y, rect) {
  const pct = (offset, size) => (size ? Math.round(Math.min(1, Math.max(0, offset / size)) * 1000) / 10 : 0);
  return { x: pct(x - rect.left, rect.width), y: pct(y - rect.top, rect.height) };
}

// Moving a mouse over a screenshot pans it toward the part under the pointer, showing what the
// left-top crop hides; leaving eases it back. Only the image moves, never the card. Off for touch,
// and under reduced motion (LIGHT_QUERY is the same check the pointer light uses).
function usePan() {
  const frame = useRef(0);
  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    if (!window.matchMedia?.(LIGHT_QUERY).matches) return;
    const el = e.currentTarget;
    const { x, y } = panPosition(e.clientX, e.clientY, el.getBoundingClientRect());
    window.cancelAnimationFrame(frame.current);
    frame.current = window.requestAnimationFrame(() => {
      el.style.setProperty("--px", `${x}%`);
      el.style.setProperty("--py", `${y}%`);
    });
  };
  const onPointerLeave = (e) => {
    window.cancelAnimationFrame(frame.current);
    e.currentTarget.style.removeProperty("--px");
    e.currentTarget.style.removeProperty("--py");
  };
  return { onPointerMove, onPointerLeave };
}

function StackList({ stack }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Built with">
      {stack.map((tech) => (
        <li
          key={tech}
          className="rounded-full px-3 py-1 text-xs font-medium text-muted shadow-inset-sm"
        >
          {tech}
        </li>
      ))}
    </ul>
  );
}

// `primary` gives Live site the teal fill. Only the featured card and the open dialog use it, so
// the grid isn't a wall of equal teal buttons; elsewhere it is a clay pill with a teal arrow.
function ProjectLinks({ project, primary }) {
  return (
    <>
      {project.live_link && (
        <a
          href={project.live_link}
          target="_blank"
          rel="noreferrer"
          className={primary ? `${accentPill} ${size}` : `${raisedPill} ${size}`}
        >
          Live site <FiArrowUpRight aria-hidden="true" className={primary ? undefined : "text-accent-ink"} />
          <span className="sr-only"> {newTabNote}</span>
        </a>
      )}
      {project.code_link && (
        <a href={project.code_link} target="_blank" rel="noreferrer" className={`${raisedPill} ${size}`}>
          <FiGithub aria-hidden="true" /> Source code
          <span className="sr-only"> {newTabNote}</span>
        </a>
      )}
    </>
  );
}

// Every card lays out the same way, so the cards stack edge to edge (CardStack): screenshot over
// text on narrow screens, side by side from lg. `featured` (the flagship) adds three feature
// highlights and the teal Live site button.
export default function ProjectCard({ project, featured = false, reveal = null }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const titleId = useId();
  const features = parseFeatures(project.features);
  const stack = parseStack(project.stack);
  const highlights = featured ? features.slice(0, 3) : [];
  const pan = usePan();

  // Lock page scroll while the dialog is open; onClose also fires for Esc.
  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal(); // if this throws, scroll is never locked
    document.body.style.overflow = "hidden";
    // Start on the close button, not on the scrollable body the browser would otherwise pick.
    closeRef.current?.focus();
  };
  const close = () => dialogRef.current?.close();
  const unlockScroll = () => {
    document.body.style.overflow = "";
  };

  return (
    <article
      className={`group flex flex-col p-4 sm:p-5 lg:flex-row lg:gap-4 ${card}`}
      // Names the card for a View Transition when the grid changes (applied under .vt-cards only).
      data-vt-card=""
      // Rises in as it scrolls into view (RevealObserver), staggered across its row. Null once the
      // visitor has filtered or expanded the grid: View Transitions animate those changes.
      data-reveal={reveal === null ? undefined : ""}
      style={{ "--vt-name": projectTransitionName(project._id), ...(reveal === null ? {} : revealIndex(reveal)) }}
    >
      {project.picture && (
        <div className="w-full shrink-0 self-start rounded-tile p-2.5 shadow-inset lg:w-3/5 lg:self-center">
          <div className="aspect-[16/10] overflow-hidden rounded-well sm:aspect-[2/1] lg:aspect-[16/10]" {...pan}>
            <Image
              src={project.picture}
              alt={`Screenshot of ${project.name}`}
              width={featured ? 960 : 640}
              height={featured ? 600 : 400}
              priority={featured}
              className="h-full w-full object-cover [object-position:var(--px,0%)_var(--py,0%)] [transition:transform_500ms_ease-out,object-position_600ms_cubic-bezier(0.16,1,0.3,1)] dark:brightness-90 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col px-2 pb-2 pt-6 lg:p-6">
        {/* tabIndex -1: "Show more projects" moves focus here, to the first card it reveals. */}
        <h3 tabIndex={-1} className={`tracking-tight ${featured ? "text-2xl" : "text-xl"}`}>
          {project.name}
        </h3>
        <p
          className={`mt-2 text-sm leading-relaxed text-muted ${featured ? "" : "line-clamp-3 flex-1"}`}
        >
          {project.description}
        </p>
        {highlights.length > 0 && (
          <ul className="mt-5 flex-1 space-y-2 text-sm text-ink">
            {highlights.map((feature) => (
              <li key={feature} className="flex gap-3">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        )}
        {stack.length > 0 && (
          <div className="mt-5">
            <StackList stack={stack} />
          </div>
        )}
        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          <ProjectLinks project={project} primary={featured} />
          {/* Opens the details panel, so it reads as a quieter in-page action than the two links. */}
          <button
            type="button"
            onClick={open}
            className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-semibold text-accent-ink underline-offset-4 transition hover:underline"
          >
            {features.length ? `See all ${features.length} features` : "Details"}
            <span className="sr-only"> of {project.name}</span>
            <FiChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => e.target === dialogRef.current && close()}
        onClose={unlockScroll}
        className="clay-dialog w-[min(44rem,calc(100%-2rem))] rounded-card bg-surface p-0 text-ink shadow-dialog backdrop:bg-[rgb(10_24_20/0.55)]"
      >
        <div className="max-h-[85vh] overflow-y-auto">
          {/* The title and close button stay in view while the feature list scrolls. */}
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-surface px-6 pb-4 pt-6 sm:px-8">
            <h3 id={titleId} className="text-2xl tracking-tight">
              {project.name}
            </h3>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close"
              className={`${raisedCircle} h-11 w-11`}
            >
              <FiX size={20} />
            </button>
          </div>
          {project.picture && (
            <div className="mx-4 rounded-tile p-2.5 shadow-inset sm:mx-6">
              <div className="h-44 overflow-hidden rounded-well sm:h-56">
                <Image
                  src={project.picture}
                  alt=""
                  width={960}
                  height={540}
                  className="h-full w-full object-cover object-left-top dark:brightness-90"
                />
              </div>
            </div>
          )}
          <div className="px-6 pb-8 pt-5 sm:px-8">
            <p className="text-sm leading-relaxed text-muted">{project.description}</p>

            {stack.length > 0 && (
              <div className="mt-5">
                <StackList stack={stack} />
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <ProjectLinks project={project} primary />
            </div>

            {features.length > 0 && (
              <>
                <h4 className="mt-8 text-lg">Features</h4>
                <ul className="mt-3 space-y-2 text-sm text-muted">
                  {features.map((feature) => (
                    <li key={feature} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </dialog>
    </article>
  );
}
