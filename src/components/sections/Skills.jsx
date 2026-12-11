import Section, { LoadError } from "@/components/Section";
import SkillIcon from "./SkillIcon";

export default function Skills({ skills }) {
  const programming = !Array.isArray(skills) ? [] : skills.filter((skill) => skill.type === "programming");

  return (
    <Section id="skills" eyebrow="Skills" title="Technologies I work with">
      {!Array.isArray(skills) ? (
        <LoadError what="skills" />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {programming.map((skill) => (
            <li
              key={skill._id}
              title={skill.description}
              className="flex items-center gap-4 rounded-xl border border-zinc-200 p-4 transition hover:-translate-y-0.5 hover:border-accent-300 dark:border-zinc-800 dark:hover:border-accent-700"
            >
              <SkillIcon title={skill.title} />
              <span className="font-medium">{skill.title}</span>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
