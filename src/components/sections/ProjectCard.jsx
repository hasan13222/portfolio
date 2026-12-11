"use client";
import { useRef } from "react";
import Image from "next/image";
import { FiExternalLink, FiGithub, FiX } from "react-icons/fi";

const linkClass =
  "inline-flex items-center gap-2 rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium transition hover:border-accent-500 hover:text-accent-600 dark:border-zinc-700 dark:hover:text-accent-400";

export default function ProjectCard({ project }) {
  const dialogRef = useRef(null);
  const features = project.features?.split("_b").map((f) => f.trim()).filter(Boolean) ?? [];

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
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 transition hover:shadow-lg dark:border-zinc-800 dark:hover:shadow-black/40">
      {project.picture && (
        <div className="aspect-video overflow-hidden bg-zinc-100 dark:bg-zinc-900">
          <Image
            src={project.picture}
            alt={`Screenshot of ${project.name}`}
            width={640}
            height={360}
            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-semibold">{project.name}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {project.description}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={open}
            className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Details
          </button>
          {project.live_link && (
            <a href={project.live_link} target="_blank" rel="noreferrer" className={linkClass}>
              <FiExternalLink /> Live
            </a>
          )}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        onClick={(e) => e.target === dialogRef.current && close()}
        onClose={unlockScroll}
        className="w-[min(40rem,calc(100%-2rem))] rounded-2xl bg-white p-0 text-zinc-900 backdrop:bg-black/60 backdrop:backdrop-blur-sm dark:bg-zinc-900 dark:text-zinc-100"
      >
        <div className="max-h-[80vh] overflow-y-auto p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h3 className="text-xl font-semibold">{project.name}</h3>
            <button type="button" onClick={close} aria-label="Close" className="rounded-full p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
              <FiX size={20} />
            </button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{project.description}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {project.live_link && (
              <a href={project.live_link} target="_blank" rel="noreferrer" className={linkClass}>
                <FiExternalLink /> Live site
              </a>
            )}
            {project.code_link && (
              <a href={project.code_link} target="_blank" rel="noreferrer" className={linkClass}>
                <FiGithub /> Source code
              </a>
            )}
          </div>

          {features.length > 0 && (
            <>
              <h4 className="mt-6 font-semibold">Features</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-600 dark:text-zinc-400">
                {features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </dialog>
    </article>
  );
}
