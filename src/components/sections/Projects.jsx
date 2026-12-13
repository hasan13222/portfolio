import Section, { LoadError } from "@/components/Section";
import ProjectGrid from "./ProjectGrid";

export default function Projects({ projects }) {
  return (
    <Section id="projects" title="Projects">
      {!Array.isArray(projects) ? <LoadError what="projects" /> : <ProjectGrid projects={projects} />}
    </Section>
  );
}
