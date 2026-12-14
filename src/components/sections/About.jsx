import Section, { LoadError } from "@/components/Section";
import { cityFromAddress, formatDate, sortByStartDesc, splitLead } from "@/lib/format";
import { revealIndex } from "@/lib/reveal";
import { homeBase } from "@/lib/site";
import { card, insetTile } from "@/lib/ui";

// Each card rises in as it scrolls into view (data-reveal), its tiles following one by one.
function Timeline({ title, items, heading, sub, order }) {
  if (!Array.isArray(items)) {
    return (
      <div className={`${card} p-6 sm:p-8`}>
        <h3 className="text-xl">{title}</h3>
        <div className="mt-6">
          <LoadError what={title.toLowerCase()} />
        </div>
      </div>
    );
  }
  if (!items.length) return null;
  return (
    <div data-reveal="" style={revealIndex(order)} className={`${card} p-6 sm:p-8`}>
      <h3 className="text-xl">{title}</h3>
      <ol className="mt-6 space-y-4">
        {sortByStartDesc(items).map((item, index) => (
          <li key={item._id} data-reveal="item" style={revealIndex(index)} className={`${insetTile} px-5 py-4`}>
            <p className="text-sm font-semibold tabular-nums text-accent-ink">
              {formatDate(item.start_date)} – {formatDate(item.end_date)}
            </p>
            <p className="mt-1.5 font-semibold">{item[heading]}</p>
            <p className="mt-0.5 text-sm text-muted">{item[sub]}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Only facts that help a visitor decide: where he is and when he can talk. Availability and the
// email address live in the hero and Contact. Phone, home address, age, nationality and
// interests stay off the page (PRODUCT.md).
function facts(personal) {
  const city = cityFromAddress(personal.address);
  return [
    ["Location", city && `${city}, ${homeBase.country}`],
    ["Timezone", city && homeBase.timezone],
  ].filter(([, value]) => value);
}

// The first sentence leads in ink; the rest follows in the muted body colour.
function Bio({ text }) {
  const [lead, rest] = splitLead(text);
  return (
    <div className="max-w-prose md:col-span-3">
      <p className="text-lg font-medium leading-relaxed text-ink">{lead}</p>
      {rest && <p className="mt-3 leading-relaxed text-muted">{rest}</p>}
    </div>
  );
}

export default function About({ personal, education, experience }) {
  const info = personal ? facts(personal) : [];

  return (
    <Section id="about" title="About">
      {!personal && !education && !experience ? (
        <LoadError what="this section" />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {personal && (
            <div data-reveal="" className={`${card} grid gap-8 p-6 sm:p-10 md:grid-cols-5 md:gap-10`}>
              <Bio text={personal.description} />
              {info.length > 0 && (
                <dl className="grid grid-flow-row-dense content-start gap-4 sm:grid-cols-2 md:col-span-2">
                  {info.map(([key, value]) => (
                    <div key={key} className={`${insetTile} px-4 py-3`}>
                      <dt className="text-xs font-medium text-muted">{key}</dt>
                      <dd className="mt-1 break-words text-sm font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}

          <div className="grid gap-10 md:grid-cols-2 md:gap-8">
            <Timeline title="Experience" items={experience} heading="designation" sub="company" order={0} />
            <Timeline title="Education" items={education} heading="institution" sub="course" order={1} />
          </div>
        </div>
      )}
    </Section>
  );
}
