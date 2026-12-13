import { SKILL_GROUPS, groupSkills, parseStack, skillInfo, usesSkill } from "@/lib/skills";

describe("skillInfo", () => {
  it.each([
    ["nodejs", "Node.js", "Backend"],
    ["Nextjs", "Next.js", "Frontend"],
    ["Javascript", "JavaScript", "Frontend"],
    ["SASS", "Sass", "Also used"],
    ["prisma", "Prisma", "Backend"],
    ["MongoDB", "MongoDB", "Data"],
  ])("maps %p to %p in %p", (title, label, group) => {
    expect(skillInfo(title)).toEqual({ label, group });
  });

  it("keeps an unknown title as is, in Other", () => {
    expect(skillInfo(" Docker ")).toEqual({ label: "Docker", group: "Other" });
    expect(skillInfo(undefined)).toEqual({ label: "", group: "Other" });
  });
});

describe("groupSkills", () => {
  it("groups by layer in a fixed order, most important first, and drops empty groups", () => {
    const groups = groupSkills([
      { _id: "1", title: "prisma" },
      { _id: "4", title: "HTML" },
      { _id: "3", title: "Docker" },
      { _id: "5", title: "Tailwind" },
      { _id: "2", title: "React" },
      { _id: "6", title: "Kubernetes" },
    ]);
    expect(groups.map((g) => g.name)).toEqual(["Frontend", "Backend", "Other"]);
    expect(groups[0].skills.map((s) => s.label)).toEqual(["React", "Tailwind CSS", "HTML"]);
    expect(groups[2].skills.map((s) => s.label)).toEqual(["Docker", "Kubernetes"]); // unknown: backend order
    expect(groups[1].skills[0]).toMatchObject({ _id: "1", title: "prisma", label: "Prisma" });
  });

  it("puts a skill with no title in Other", () => {
    const [other] = groupSkills([{ _id: "x" }, { _id: "y", title: "Docker" }]);
    expect(other.name).toBe("Other");
    expect(other.skills.map((s) => s.label)).toEqual(["", "Docker"]);
  });

  it("lists the groups in display order", () => {
    expect(SKILL_GROUPS).toEqual(["Frontend", "Backend", "Data", "Also used", "Other"]);
  });
});

describe("parseStack", () => {
  it("accepts an array or a comma-separated string", () => {
    expect(parseStack([" React ", "", "Node.js"])).toEqual(["React", "Node.js"]);
    expect(parseStack("React, Node.js,, ")).toEqual(["React", "Node.js"]);
  });

  it.each([undefined, null, 4, {}])("returns nothing for %p", (value) => {
    expect(parseStack(value)).toEqual([]);
  });
});

describe("usesSkill", () => {
  it("matches a project's stack by display name, ignoring case and spelling variants", () => {
    const project = { stack: "nodejs, react" };
    expect(usesSkill(project, "Node.js")).toBe(true);
    expect(usesSkill(project, "React")).toBe(true);
    expect(usesSkill(project, "MongoDB")).toBe(false);
  });

  it("is false for a project without a stack", () => {
    expect(usesSkill({}, "React")).toBe(false);
    expect(usesSkill(undefined, "React")).toBe(false);
  });
});
