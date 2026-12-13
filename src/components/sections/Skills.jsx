import Section, { LoadError } from "@/components/Section";
import { groupSkills } from "@/lib/skills";
import SkillIcon from "./SkillIcon";

export default function Skills({ skills }) {
  const groups = Array.isArray(skills) ? groupSkills(skills.filter((skill) => skill.type === "programming")) : [];

  return (
    <Section id="skills" title="Technologies I work with">
      {!Array.isArray(skills) ? (
        <LoadError what="skills" />
      ) : (
        <div className="space-y-10">
          {groups.map((group) => (
            <div key={group.name}>
              <h3 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">{group.name}</h3>
              <ul className="mt-4 flex flex-wrap gap-3">
                {group.skills.map((skill) => (
                  <li
                    key={skill._id}
                    className="flex items-center gap-3 rounded-xl border border-zinc-200 py-2.5 pl-3 pr-4 dark:border-zinc-800"
                  >
                    <SkillIcon title={skill.title} />
                    <span className="font-medium">{skill.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}
