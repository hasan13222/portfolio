"use client";
import { useId, useRef } from "react";
import Image from "next/image";
import { FiExternalLink, FiGithub, FiX } from "react-icons/fi";

const pillBase =
  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition";
const outlinePill = `${pillBase} border border-zinc-300 hover:border-accent-500 hover:text-accent-600 dark:border-zinc-700 dark:hover:text-accent-400`;
const solidPill = `${pillBase} bg-zinc-900 text-white hover:bg-zinc-700 active:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300`;

// Features arrive as one string separated by "_b".
export function parseFeatures(features) {
  return typeof features === "string" ? features.split("_b").map((f) => f.trim()).filter(Boolean) : [];
}

// Optional stack: an array or a comma-separated string. Not every project has one.
export function parseStack(stack) {
  if (Array.isArray(stack)) return stack.map((s) => String(s).trim()).filter(Boolean);
  if (typeof stack === "string") return stack.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
}

function StackList({ stack }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Built with">
      {stack.map((tech) => (
        <li
          key={tech}
          className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
        >
          {tech}
        </li>
      ))}
    </ul>
  );
}

function ProjectLinks({ project }) {
  return (
    <>
      {project.live_link && (
        <a href={project.live_link} target="_blank" rel="noreferrer" className={solidPill}>
          <FiExternalLink aria-hidden="true" /> Live site
        </a>
      )}
      {project.code_link && (
        <a href={project.code_link} target="_blank" rel="noreferrer" className={outlinePill}>
          <FiGithub aria-hidden="true" /> Source code
        </a>
      )}
    </>
  );
}

export default function ProjectCard({ project, featured = false }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const features = parseFeatures(project.features);
  const stack = parseStack(project.stack);
  const highlights = featured ? features.slice(0, 4) : [];

  // Lock page scroll while the dialog is open; onClose also fires for Esc.
  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal(); // if this throws, scroll is never locked
    document.body.style.overflow = "hidden";
  };
  const close = () => dialogRef.current?.close();
  const unlockScroll = () => {
    document.body.style.overflow = "";
  };

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm shadow-black/[0.03] transition hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-950 dark:hover:shadow-black/40 ${
        featured ? "sm:col-span-2 md:flex-row" : ""
      }`}
    >
      {project.picture && (
        <div
          className={`aspect-video shrink-0 overflow-hidden bg-zinc-100 dark:bg-zinc-900 ${
            featured ? "md:aspect-auto md:w-3/5" : ""
          }`}
        >
          <Image
            src={project.picture}
            alt={`Screenshot of ${project.name}`}
            width={featured ? 960 : 640}
            height={featured ? 600 : 360}
            className="h-full w-full object-cover object-top transition duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>
      )}
      <div className={`flex flex-1 flex-col p-6 ${featured ? "md:p-8" : ""}`}>
        <h3 className={`font-semibold ${featured ? "text-2xl tracking-tight" : "text-lg"}`}>{project.name}</h3>
        <p
          className={`mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 ${
            featured ? "" : "line-clamp-3 flex-1"
          }`}
        >
          {project.description}
        </p>
        {highlights.length > 0 && (
          <ul className="mt-5 flex-1 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
            {highlights.map((feature) => (
              <li key={feature} className="flex gap-3">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" />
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
        <div className="mt-6 flex flex-wrap gap-2">
          <ProjectLinks project={project} />
          <button
            type="button"
            onClick={open}
            className="rounded-full px-4 py-2 text-sm font-medium text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-zinc-900 hover:decoration-zinc-900 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-100 dark:hover:decoration-zinc-100"
          >
            {features.length ? `All ${features.length} features` : "Details"}
            <span className="sr-only"> of {project.name}</span>
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => e.target === dialogRef.current && close()}
        onClose={unlockScroll}
        className="w-[min(44rem,calc(100%-2rem))] rounded-2xl bg-white p-0 text-zinc-900 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm dark:bg-zinc-900 dark:text-zinc-100"
      >
        <div className="max-h-[85vh] overflow-y-auto">
          {project.picture && (
            <div className="aspect-video overflow-hidden bg-zinc-100 dark:bg-zinc-800">
              <Image
                src={project.picture}
                alt=""
                width={960}
                height={540}
                className="h-full w-full object-cover object-top"
              />
            </div>
          )}
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h3 id={titleId} className="text-xl font-semibold">
                {project.name}
              </h3>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="-m-1 rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <FiX size={20} />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{project.description}</p>

            {stack.length > 0 && (
              <div className="mt-5">
                <StackList stack={stack} />
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              <ProjectLinks project={project} />
            </div>

            {features.length > 0 && (
              <>
                <h4 className="mt-8 font-semibold">Features</h4>
                <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {features.map((feature) => (
                    <li key={feature} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" />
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
