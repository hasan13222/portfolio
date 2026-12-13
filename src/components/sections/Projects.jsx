import Section, { LoadError } from "@/components/Section";
import ProjectCard from "./ProjectCard";

// The first project from the backend is the flagship and gets a full-width card.
export default function Projects({ projects }) {
  return (
    <Section id="projects" title="Selected projects">
      {!Array.isArray(projects) ? (
        <LoadError what="projects" />
      ) : (
        <div className="grid gap-8 sm:grid-cols-2">
          {projects.map((project, index) => (
            <ProjectCard key={project._id} project={project} featured={index === 0} />
          ))}
        </div>
      )}
    </Section>
  );
}
