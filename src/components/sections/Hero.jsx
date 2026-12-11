import Image from "next/image";
import { cvPath, socialLinks } from "@/lib/site";

export default function Hero({ summary }) {
  return (
    <section className="flex min-h-[calc(100vh-4rem)] flex-col-reverse items-center justify-center gap-12 py-16 md:flex-row md:justify-between">
      <div className="max-w-xl text-center md:text-left">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          {summary?.title ?? "Hi, I'm Jamil"}
        </h1>
        {summary?.subtitle && (
          <p className="mt-3 text-lg font-medium text-accent-600 dark:text-accent-400">{summary.subtitle}</p>
        )}
        {summary?.description && (
          <p className="mt-6 leading-relaxed text-zinc-600 dark:text-zinc-400">{summary.description}</p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
          <a
            href="#contact"
            className="rounded-full bg-accent-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-accent-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
          >
            Contact me
          </a>
          <a
            href={cvPath}
            download
            className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-medium transition hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-zinc-300"
          >
            Download CV
          </a>
        </div>

        <ul className="mt-8 flex justify-center gap-4 md:justify-start">
          {socialLinks.map(({ href, label, Icon }) => (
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

      {summary?.picture && (
        <Image
          src={summary.picture}
          alt="Portrait of Jamil"
          width={320}
          height={320}
          priority
          className="h-56 w-56 rounded-full object-cover ring-4 ring-accent-100 sm:h-72 sm:w-72 dark:ring-accent-900/40"
        />
      )}
    </section>
  );
}
