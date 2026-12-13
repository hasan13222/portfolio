import Section, { LoadError } from "@/components/Section";
import { groupSkills, usesSkill } from "@/lib/skills";
import { card } from "@/lib/ui";
import SkillChip from "./SkillChip";

export default function Skills({ skills, projects }) {
  // One flat list, no headings. Grouping still sets the order: frontend first, then backend,
  // data and the older tools, each sorted by importance.
  const ordered = Array.isArray(skills)
    ? groupSkills(skills.filter((skill) => skill.type === "programming")).flatMap((group) => group.skills)
    : [];
  const list = Array.isArray(projects) ? projects : [];
  const countFor = (label) => list.filter((project) => usesSkill(project, label)).length;

  return (
    <Section id="skills" title="Skills">
      {!Array.isArray(skills) ? (
        <LoadError what="skills" />
      ) : (
        <ul className={`${card} flex flex-wrap gap-3 p-6 sm:gap-4 sm:p-10`}>
          {ordered.map((skill) => (
            <li key={skill._id}>
              <SkillChip skill={skill} count={countFor(skill.label)} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
