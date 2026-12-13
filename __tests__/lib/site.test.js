import { cvPath, navLinks, socialLinks } from "@/lib/site";

describe("site config", () => {
  it("links every nav item to an in-page anchor", () => {
    expect(navLinks.length).toBeGreaterThan(0);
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
    }
  });

  it("serves the CV from the site root", () => {
    expect(cvPath).toMatch(/^\/.+\.pdf$/);
  });
});
