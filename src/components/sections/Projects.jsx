import Section, { LoadError } from "@/components/Section";
import ProjectCard from "./ProjectCard";

export default function Projects({ projects }) {
  return (
    <Section id="projects" eyebrow="Portfolio" title="Selected projects">
      {!Array.isArray(projects) ? (
        <LoadError what="projects" />
      ) : (
        <div className="grid gap-8 sm:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      )}
    </Section>
  );
}
