import Section, { LoadError } from "@/components/Section";
import { age, formatDate } from "@/lib/format";

function Timeline({ title, items, heading, sub }) {
  if (!Array.isArray(items)) {
    return (
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <div className="mt-6">
          <LoadError what={title.toLowerCase()} />
        </div>
      </div>
    );
  }
  if (!items.length) return null;
  return (
    <div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <ol className="mt-6 space-y-6 border-l border-zinc-200 dark:border-zinc-800">
        {items.map((item) => (
          <li key={item._id} className="relative pl-6">
            <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent-500" />
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              {formatDate(item.start_date)} – {formatDate(item.end_date)}
            </p>
            <p className="mt-1 font-medium">{item[heading]}</p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{item[sub]}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function About({ personal, education, experience }) {
  const info = personal
    ? [
        ["Age", age(personal.birthDate)],
        ["Nationality", personal.nationality],
        ["Address", personal.address],
        ["Email", personal.email],
        ["Phone", personal.phone],
        ["Study", personal.study],
        ["Degree", personal.degree],
        ["Interest", personal.interest],
        ["Freelance", personal.freelance],
      ].filter(([, value]) => value !== null && value !== undefined && value !== "")
    : [];

  return (
    <Section id="about" eyebrow="About" title={personal?.name ? `About ${personal.name}` : "About me"}>
      {!personal && !education && !experience ? (
        <LoadError what="this section" />
      ) : (
        <div className="space-y-16">
          {personal && (
            <div className="grid gap-10 md:grid-cols-5">
              <div className="md:col-span-3">
                {personal.title && <p className="font-medium text-accent-600 dark:text-accent-400">{personal.title}</p>}
                <p className="mt-4 leading-relaxed text-zinc-600 dark:text-zinc-400">{personal.description}</p>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm md:col-span-2">
                {info.map(([key, value]) => (
                  <div key={key} className="contents">
                    <dt className="text-zinc-500">{key}</dt>
                    <dd className="break-words font-medium">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className="grid gap-12 md:grid-cols-2">
            <Timeline title="Experience" items={experience} heading="company" sub="designation" />
            <Timeline title="Education" items={education} heading="institution" sub="course" />
          </div>
        </div>
      )}
    </Section>
  );
}
