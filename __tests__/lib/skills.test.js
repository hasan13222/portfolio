import { SKILL_GROUPS, groupSkills, skillInfo } from "@/lib/skills";

describe("skillInfo", () => {
  it.each([
    ["nodejs", "Node.js", "Backend"],
    ["Nextjs", "Next.js", "Frontend"],
    ["Javascript", "JavaScript", "Frontend"],
    ["SASS", "Sass", "Frontend"],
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
  it("groups by layer in a fixed order, keeps backend order inside a group and drops empty groups", () => {
    const groups = groupSkills([
      { _id: "1", title: "prisma" },
      { _id: "2", title: "React" },
      { _id: "3", title: "Docker" },
      { _id: "4", title: "HTML" },
    ]);
    expect(groups.map((g) => g.name)).toEqual(["Frontend", "Backend", "Other"]);
    expect(groups[0].skills.map((s) => s.label)).toEqual(["React", "HTML"]);
    expect(groups[1].skills[0]).toMatchObject({ _id: "1", title: "prisma", label: "Prisma" });
  });

  it("lists the groups in display order", () => {
    expect(SKILL_GROUPS).toEqual(["Frontend", "Backend", "Data", "Other"]);
  });
});
