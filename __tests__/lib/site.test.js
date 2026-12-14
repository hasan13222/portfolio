import { cvLabel, cvPath, navLinks, rolePhrases, socialLinks } from "@/lib/site";

describe("site config", () => {
  it("links every nav item to an in-page anchor, with Projects first", () => {
    expect(navLinks.length).toBeGreaterThan(0);
    expect(navLinks[0].href).toBe("#projects");
    for (const link of navLinks) {
      expect(link.href).toMatch(/^#[a-z]+$/);
      expect(link.label).toBeTruthy();
    }
  });

  it("uses https URLs with an icon and label for every social link", () => {
    expect(socialLinks.length).toBeGreaterThan(0);
    for (const link of socialLinks) {
      expect(link.href).toMatch(/^https:\/\//);
      expect(typeof link.Icon).toBe("function");
      expect(link.label).toBeTruthy();
      expect(typeof link.inHero).toBe("boolean");
    }
  });

  it("keeps Facebook out of the hero", () => {
    expect(socialLinks.filter((l) => l.inHero).map((l) => l.label)).toEqual(["GitHub", "LinkedIn"]);
  });

  it("serves the CV from the site root and says it is a PDF", () => {
    expect(cvPath).toMatch(/^\/.+\.pdf$/);
    expect(cvLabel).toMatch(/PDF/);
  });

  it("lists the roles the hero types, Software Engineer first", () => {
    expect(rolePhrases).toEqual(["Software Engineer", "Full Stack Developer", "Node.js Developer"]);
  });
});
