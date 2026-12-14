import Image from "next/image";
import { FiArrowDown, FiDownload } from "react-icons/fi";
import { isAvailable } from "@/lib/format";
import Tooltip from "@/components/Tooltip";
import Typewriter from "./Typewriter";
import { availabilityLabel, cvLabel, cvPath, newTabNote, rolePhrases, socialLinks } from "@/lib/site";
import { accentPill, raisedCircle, raisedPill } from "@/lib/ui";

// The hero is pressed out of the clay on load: the portrait disc rises, its ring sinks, the badge
// sinks, then the actions rise one after another. Only shadows change; the text is there from the
// first frame. Reduced motion shows the finished relief straight away.
const mould = (delay) => ({
  className: "animate-mould motion-reduce:animate-none",
  style: { animationDelay: `${delay}ms` },
});

// The portrait's ripples (.ripples in globals.css): soft teal waves that keep emerging from behind
// the disc and flowing outward, fading as they grow, over a breathing mint glow, with a slow band of
// light turning through them. RIPPLE_COUNT waves share one loop, evenly staggered.
export const RIPPLE_COUNT = 6;

function liveCount(projects) {
  return Array.isArray(projects) ? projects.filter((project) => project?.live_link).length : 0;
}

export default function Hero({ summary, projects, freelance }) {
  const shipped = liveCount(projects);

  return (
    // One grid, three arrangements, so the single portrait image moves instead of loading twice:
    // phones put a small portrait beside the name so the work starts on the first screen; tablets
    // stack a large portrait above centred text; desktops put it to the right.
    <section
      data-hero=""
      className="grid grid-cols-[auto_1fr] items-center gap-x-4 pb-6 pt-6 [grid-template-areas:'badge_badge'_'pic_title'_'rest_rest'] sm:grid-cols-1 sm:justify-items-center sm:gap-x-0 sm:pt-12 sm:text-center sm:[grid-template-areas:'pic'_'badge'_'title'_'rest'] lg:grid-cols-[1fr_auto] lg:justify-items-start lg:gap-x-14 lg:pb-10 lg:pt-20 lg:text-left lg:[grid-template-areas:'badge_pic'_'title_pic'_'rest_pic']"
    >
      {isAvailable(freelance) && (
        <p
          className={`mb-5 inline-flex items-center gap-2.5 justify-self-start rounded-full px-4 py-2 text-sm font-medium text-ink shadow-inset [grid-area:badge] sm:mb-7 sm:justify-self-center lg:justify-self-start lg:self-end ${mould(300).className}`}
          style={mould(300).style}
        >
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
          {availabilityLabel}
        </p>
      )}
      <div className="[grid-area:title]">
        <h1 className="text-4xl leading-[1.04] tracking-[-0.03em] sm:text-6xl lg:text-[4.25rem]">
          {summary?.title ?? "Hi, I'm Jamil"}
        </h1>
        {/* The job title types and deletes each role in turn (Typewriter.jsx). */}
        <p className="mt-2 text-base font-semibold text-accent-ink sm:mt-4 sm:text-lg">
          <Typewriter phrases={rolePhrases} />
        </p>
      </div>

      <div className="max-w-2xl [grid-area:rest] lg:self-start">
        {/* The positioning in one line: shipped, working products. */}
        {shipped > 0 && (
          <a
            href="#projects"
            className="group mt-3 inline-flex min-h-11 items-center gap-2 rounded-full text-base font-semibold text-ink sm:text-lg"
          >
            <span>
              <span className="tabular-nums text-accent-ink">{shipped}</span> {shipped === 1 ? "app" : "apps"} shipped and
              live: see the work
            </span>
            <FiArrowDown
              aria-hidden="true"
              className="text-accent-ink transition group-hover:translate-y-0.5 motion-reduce:transition-none"
            />
          </a>
        )}

        {summary?.description && (
          <p className="mt-3 max-w-xl leading-relaxed text-muted sm:mx-auto sm:mt-4 lg:mx-0">{summary.description}</p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-9 sm:justify-center sm:gap-4 lg:justify-start">
          <a href="#contact" className={`${accentPill} px-5 py-3.5 text-sm sm:px-7 ${mould(420).className}`} style={mould(420).style}>
            Contact me
          </a>
          <a
            href={cvPath}
            download
            className={`${raisedPill} px-5 py-3.5 text-sm sm:px-7 ${mould(490).className}`}
            style={mould(490).style}
          >
            <FiDownload aria-hidden="true" /> {cvLabel}
          </a>
          <ul className="flex gap-3 sm:gap-4">
            {socialLinks
              .filter((link) => link.inHero)
              .map(({ href, label, Icon }, index) => (
                <li key={href} className="group relative">
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${label} ${newTabNote}`}
                    className={`${raisedCircle} h-12 w-12 hover:text-accent-ink ${mould(560 + index * 70).className}`}
                    style={mould(560 + index * 70).style}
                  >
                    <Icon size={17} />
                  </a>
                  <Tooltip label={label} />
                </li>
              ))}
          </ul>
        </div>
      </div>

      {summary?.picture && (
        // The ripples sit behind the disc, whose own surface hides them inside it, so the portrait
        // itself never moves; LoopPause pauses them off screen (data-loop). clay-glow is the disc's
        // steady clay highlight.
        <div data-loop="" className="relative shrink-0 [grid-area:pic] sm:mb-10 lg:mb-0">
          <span aria-hidden="true" className="ripples">
            <span className="ripple-glow" />
            {Array.from({ length: RIPPLE_COUNT }, (_, i) => (
              <span key={i} className="ripple" style={{ "--i": i }} />
            ))}
            <span className="ripple-sheen" />
          </span>
          <div
            className={`clay-glow rounded-full bg-surface p-2 shadow-raised sm:p-5 sm:shadow-raised-lg ${mould(0).className}`}
            style={mould(0).style}
          >
            <div className={`rounded-full p-1.5 shadow-inset sm:p-3.5 ${mould(200).className}`} style={mould(200).style}>
              <Image
                src={summary.picture}
                alt="Portrait of Jamil"
                width={320}
                height={320}
                priority
                sizes="(min-width: 1024px) 240px, (min-width: 640px) 208px, 72px"
                className="h-[72px] w-[72px] rounded-full object-cover sm:h-52 sm:w-52 lg:h-60 lg:w-60"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
