import Section, { LoadError } from "@/components/Section";
import { cityFromAddress, formatDate, sortByStartDesc } from "@/lib/format";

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
        {sortByStartDesc(items).map((item) => (
          <li key={item._id} className="relative pl-6">
            <span aria-hidden="true" className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent-500" />
            <p className="text-xs uppercase tabular-nums tracking-wide text-zinc-500 dark:text-zinc-400">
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

// Only facts that help a visitor decide: where, how to reach, whether available.
// Phone, home address, age, nationality and interests stay off the page (PRODUCT.md).
function facts(personal) {
  return [
    ["Location", cityFromAddress(personal.address)],
    ["Email", personal.email && <a href={`mailto:${personal.email}`} className="text-accent-600 hover:underline dark:text-accent-400">{personal.email}</a>],
    ["Freelance", personal.freelance],
  ].filter(([, value]) => value);
}

export default function About({ personal, education, experience }) {
  const info = personal ? facts(personal) : [];

  return (
    <Section id="about" title="Experience and background">
      {!personal && !education && !experience ? (
        <LoadError what="this section" />
      ) : (
        <div className="space-y-16">
          {personal && (
            <div className="grid gap-10 md:grid-cols-5">
              <p className="max-w-prose leading-relaxed text-zinc-600 md:col-span-3 dark:text-zinc-400">
                {personal.description}
              </p>
              {info.length > 0 && (
                <dl className="grid grid-cols-[auto_1fr] content-start gap-x-6 gap-y-3 text-sm md:col-span-2">
                  {info.map(([key, value]) => (
                    <div key={key} className="contents">
                      <dt className="text-zinc-500 dark:text-zinc-400">{key}</dt>
                      <dd className="break-words font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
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
