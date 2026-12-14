// Display names and stack layers for skills the backend returns. Keys are the lowercased
// backend titles, listed most important first inside each layer: that is the display order.
// Unknown skills keep their backend title and land in "Other", in backend order.
const SKILLS = {
  react: { label: "React", group: "Frontend" },
  nextjs: { label: "Next.js", group: "Frontend" },
  "next.js": { label: "Next.js", group: "Frontend" },
  typescript: { label: "TypeScript", group: "Frontend" },
  javascript: { label: "JavaScript", group: "Frontend" },
  redux: { label: "Redux", group: "Frontend" },
  tailwind: { label: "Tailwind CSS", group: "Frontend" },
  html: { label: "HTML", group: "Frontend" },
  css: { label: "CSS", group: "Frontend" },
  sass: { label: "Sass", group: "Also used" },
  bootstrap: { label: "Bootstrap", group: "Also used" },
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

const RANK = Object.fromEntries(Object.keys(SKILLS).map((key, index) => [key, index]));

// "Also used" holds tools that are part of the record but not the pitch, so the main layers stay short.
export const SKILL_GROUPS = ["Frontend", "Backend", "Data", "Also used", "Other"];

const key = (title) => String(title ?? "").trim().toLowerCase();

export function skillInfo(title) {
  const raw = String(title ?? "").trim();
  return SKILLS[key(raw)] ?? { label: raw, group: "Other" };
}

// Groups skills by layer, in SKILL_GROUPS order, sorts each layer by importance (unknown
// skills keep backend order) and drops empty groups.
export function groupSkills(skills) {
  const groups = new Map(SKILL_GROUPS.map((name) => [name, []]));
  for (const skill of skills) {
    const info = skillInfo(skill.title);
    groups.get(info.group).push({ ...skill, label: info.label });
  }
  const rank = (skill) => RANK[key(skill.title)] ?? Infinity;
  return SKILL_GROUPS.map((name) => ({ name, skills: [...groups.get(name)].sort((a, b) => rank(a) - rank(b)) })).filter(
    (g) => g.skills.length
  );
}

// Optional project stack: an array or a comma-separated string. Not every project has one.
export function parseStack(stack) {
  if (Array.isArray(stack)) return stack.map((s) => String(s).trim()).filter(Boolean);
  if (typeof stack === "string") return stack.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
}

// Whether a project lists the skill (by display name, so "nodejs" matches "Node.js").
export function usesSkill(project, label) {
  return parseStack(project?.stack).some((tech) => skillInfo(tech).label.toLowerCase() === label.toLowerCase());
}

// Icons for skills whose backend title names several tools or isn't a file-safe name: each
// shows its lead tool's logo, or a generic icon (ai, multitenant) for a skill with no logo. Keys are lowercased backend titles; values are /techs file names.
const ICONS = {
  "express.js & rest apis": "express",
  "graphql & websocket": "graphql",
  "aws serverless": "aws",
  "tanstack query": "tanstack",
  "shadcn/ui & ant design": "shadcnui",
  "docker & nginx": "docker",
  "git, github & ci/cd": "git",
  "testing (jest & vitest)": "jest",
  "ai agents & llm integration": "ai",
  "multi-tenant architecture": "multitenant",
};

// The local icon for a skill: /techs/<name>.png, where <name> is the title in lowercase with
// everything but letters and digits removed ("Next.js" -> nextjs), unless ICONS names one.
// Returns null for a title with no letters or digits.
export function skillIconPath(title) {
  const name = ICONS[key(title)] ?? key(title).replace(/[^a-z0-9]/g, "");
  return name ? `/techs/${name}.png` : null;
}

// Window event a skill chip sends to filter the project grid; `detail` is the skill label.
export const FILTER_EVENT = "projects:filter";
