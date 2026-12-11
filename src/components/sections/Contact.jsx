import Section from "@/components/Section";
import ContactForm from "./ContactForm";

export default function Contact({ email }) {
  return (
    <Section id="contact" eyebrow="Contact" title="Let's work together">
      <div className="grid gap-10 md:grid-cols-5">
        <div className="md:col-span-2">
          <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
            Have a project in mind or just want to say hello? Send a message and I&apos;ll get back to you.
          </p>
          {email && (
            <a href={`mailto:${email}`} className="mt-4 inline-block font-medium text-accent-600 hover:underline dark:text-accent-400">
              {email}
            </a>
          )}
        </div>
        <div className="md:col-span-3">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
