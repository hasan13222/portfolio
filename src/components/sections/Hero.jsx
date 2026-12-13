import Image from "next/image";
import { FiArrowDown, FiDownload } from "react-icons/fi";
import { cvLabel, cvPath, socialLinks } from "@/lib/site";

function liveCount(projects) {
  return Array.isArray(projects) ? projects.filter((project) => project?.live_link).length : 0;
}

export default function Hero({ summary, projects }) {
  const shipped = liveCount(projects);

  return (
    <section className="flex flex-col-reverse items-center gap-10 pb-4 pt-12 md:flex-row md:justify-between md:gap-12 md:pb-8 md:pt-24">
      <div className="max-w-xl text-center md:text-left">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{summary?.title ?? "Hi, I'm Jamil"}</h1>
        {summary?.subtitle && (
          <p className="mt-3 text-lg font-medium text-accent-600 dark:text-accent-400">{summary.subtitle}</p>
        )}
        {summary?.description && (
          <p className="mt-6 leading-relaxed text-zinc-600 dark:text-zinc-400">{summary.description}</p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
          <a
            href="#contact"
            className="rounded-full bg-accent-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-accent-700 active:bg-accent-800"
          >
            Contact me
          </a>
          <a
            href={cvPath}
            download
            className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-6 py-3 text-sm font-medium transition hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-zinc-300"
          >
            <FiDownload aria-hidden="true" /> {cvLabel}
          </a>
          <ul className="flex gap-2">
            {socialLinks
              .filter((link) => link.inHero)
              .map(({ href, label, Icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="block rounded-full border border-zinc-200 p-3 text-zinc-600 transition hover:border-accent-500 hover:text-accent-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-accent-400"
                  >
                    <Icon size={16} />
                  </a>
                </li>
              ))}
          </ul>
        </div>

        {shipped > 0 && (
          <a
            href="#projects"
            className="group mt-10 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <span>
              <span className="tabular-nums text-zinc-900 dark:text-zinc-100">{shipped}</span>{" "}
              {shipped === 1 ? "app" : "apps"} shipped and live: see the work
            </span>
            <FiArrowDown aria-hidden="true" className="transition group-hover:translate-y-0.5" />
          </a>
        )}
      </div>

      {summary?.picture && (
        <Image
          src={summary.picture}
          alt="Portrait of Jamil"
          width={320}
          height={320}
          priority
          className="h-44 w-44 rounded-full object-cover ring-4 ring-accent-100 sm:h-64 sm:w-64 dark:ring-accent-900/40"
        />
      )}
    </section>
  );
}
