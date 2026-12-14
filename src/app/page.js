import { getData } from "@/lib/api";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";

// getData calls are deduplicated by Next's fetch cache, so this adds no extra request.
export async function generateMetadata() {
  const summary = await getData("dashboard/summary");
  const title = summary?.title ? `${summary.title} — ${summary.subtitle ?? "Web Developer"}` : undefined;
  return {
    ...(title && { title }),
    openGraph: {
      title: title ?? "Jamil — Full Stack Web Developer",
      description: summary?.description,
      type: "website",
      // No images here: opengraph-image.jsx draws the 1200×630 preview card.
    },
  };
}

export default async function Home() {
  const [summary, personal, education, experience, skills, projects] = await Promise.all([
    getData("dashboard/summary"),
    getData("about/personal-details"),
    getData("education"),
    getData("experience"),
    getData("skills"),
    getData("projects"),
  ]);

  return (
    <>
      <Hero summary={summary} projects={projects} freelance={personal?.freelance} />
      <Projects projects={projects} />
      <About personal={personal} education={education} experience={experience} />
      <Skills skills={skills} projects={projects} />
      <Contact email={personal?.email} freelance={personal?.freelance} />
    </>
  );
}
