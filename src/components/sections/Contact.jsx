import { FiDownload } from "react-icons/fi";
import Section from "@/components/Section";
import { cvLabel, cvPath } from "@/lib/site";
import ContactForm from "./ContactForm";

export default function Contact({ email, freelance }) {
  const available = typeof freelance === "string" && /^available$/i.test(freelance.trim());

  return (
    <Section id="contact" title="Let's work together">
      <div className="grid gap-10 md:grid-cols-5">
        <div className="md:col-span-2">
          {available && (
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent-50 px-3 py-1 text-sm font-medium text-accent-800 dark:bg-accent-950 dark:text-accent-200">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent-500" />
              Available for freelance projects
            </p>
          )}
          <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
            Have a project in mind or a role to fill? Tell me what you&apos;re building and I&apos;ll get back to you.
          </p>
          <ul className="mt-6 space-y-3">
            {email && (
              <li>
                <a href={`mailto:${email}`} className="font-medium text-accent-600 hover:underline dark:text-accent-400">
                  {email}
                </a>
              </li>
            )}
            <li>
              <a
                href={cvPath}
                download
                className="inline-flex items-center gap-2 font-medium text-zinc-700 hover:text-zinc-900 hover:underline dark:text-zinc-300 dark:hover:text-zinc-100"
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
