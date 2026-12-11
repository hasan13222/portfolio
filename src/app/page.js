import { getData } from "@/lib/api";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";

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
      <Hero summary={summary} />
      <About personal={personal} education={education} experience={experience} />
      <Skills skills={skills} />
      <Projects projects={projects} />
      <Contact email={personal?.email} />
    </>
  );
}
