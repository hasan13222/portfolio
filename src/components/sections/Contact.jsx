import { FiDownload, FiMail } from "react-icons/fi";
import Section from "@/components/Section";
import { isAvailable } from "@/lib/format";
import { availabilityLabel, cvLabel, cvPath } from "@/lib/site";
import { card } from "@/lib/ui";
import ContactForm from "./ContactForm";

export default function Contact({ email, freelance }) {
  return (
    <Section id="contact" title="Contact">
      <div className={`${card} grid gap-10 p-6 sm:p-10 md:grid-cols-5 md:gap-12`}>
        <div className="md:col-span-2">
          {isAvailable(freelance) && (
            <p className="mb-6 inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-medium shadow-inset">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
              {availabilityLabel}
            </p>
          )}
          <p className="leading-relaxed text-muted">
            Have a project in mind or a role to fill? Tell me what you&apos;re building and I&apos;ll get back to you.
          </p>
          <ul className="mt-5 space-y-1">
            {email && (
              <li>
                <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center gap-2 rounded font-semibold text-accent-ink underline-offset-4 hover:underline">
                  <FiMail aria-hidden="true" /> {email}
                </a>
              </li>
            )}
            <li>
              <a
                href={cvPath}
                download
                className="inline-flex min-h-11 items-center gap-2 rounded font-medium text-muted underline-offset-4 transition hover:text-ink hover:underline"
              >
                <FiDownload aria-hidden="true" /> {cvLabel}
              </a>
            </li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <ContactForm email={email} />
        </div>
      </div>
    </Section>
  );
}
