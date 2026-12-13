// Display names and stack layers for skills the backend returns. Keys are the lowercased
// backend titles. Unknown skills keep their backend title and land in "Other".
const SKILLS = {
  html: { label: "HTML", group: "Frontend" },
  css: { label: "CSS", group: "Frontend" },
  javascript: { label: "JavaScript", group: "Frontend" },
  typescript: { label: "TypeScript", group: "Frontend" },
  react: { label: "React", group: "Frontend" },
  nextjs: { label: "Next.js", group: "Frontend" },
  "next.js": { label: "Next.js", group: "Frontend" },
  redux: { label: "Redux", group: "Frontend" },
  tailwind: { label: "Tailwind CSS", group: "Frontend" },
  sass: { label: "Sass", group: "Frontend" },
  bootstrap: { label: "Bootstrap", group: "Frontend" },
  nodejs: { label: "Node.js", group: "Backend" },
  "node.js": { label: "Node.js", group: "Backend" },
  express: { label: "Express", group: "Backend" },
  expressjs: { label: "Express", group: "Backend" },
  prisma: { label: "Prisma", group: "Backend" },
  graphql: { label: "GraphQL", group: "Backend" },
  mongodb: { label: "MongoDB", group: "Data" },
  mongoose: { label: "Mongoose", group: "Data" },
  postgresql: { label: "PostgreSQL", group: "Data" },
  mysql: { label: "MySQL", group: "Data" },
  firebase: { label: "Firebase", group: "Data" },
};

export const SKILL_GROUPS = ["Frontend", "Backend", "Data", "Other"];

export function skillInfo(title) {
  const raw = String(title ?? "").trim();
  return SKILLS[raw.toLowerCase()] ?? { label: raw, group: "Other" };
}

// Groups skills by layer, in SKILL_GROUPS order, keeping the backend order inside a group
// and dropping empty groups.
export function groupSkills(skills) {
  const groups = new Map(SKILL_GROUPS.map((name) => [name, []]));
  for (const skill of skills) {
    const info = skillInfo(skill.title);
    groups.get(info.group).push({ ...skill, label: info.label });
  }
  return SKILL_GROUPS.map((name) => ({ name, skills: groups.get(name) })).filter((g) => g.skills.length);
}
