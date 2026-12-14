import { render, screen } from "@testing-library/react";
import Home, { generateMetadata } from "@/app/page";
import { getData } from "@/lib/api";
import { apiData, summary } from "@tests/fixtures";

jest.mock("@/lib/api", () => ({ getData: jest.fn() }));

afterEach(() => {
  getData.mockReset();
});

describe("Home", () => {
  it("requests every section's data and renders it", async () => {
    getData.mockImplementation(async (path) => apiData[path])

    const { container } = render(await Home())

    expect(getData.mock.calls.map(([path]) => path).sort()).toEqual(
      Object.keys(apiData).sort(),
    )
    expect(
      screen.getByRole("heading", { level: 1, name: summary.title }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("heading", { level: 2, name: "About" }),
    ).toBeInTheDocument()
    expect(screen.getByText("React")).toBeInTheDocument()
    expect(
      screen.getByRole("heading", { level: 3, name: "Shop App" }),
    ).toBeInTheDocument()
    const email = apiData["about/personal-details"].email
    expect(
      container.querySelector(`section#contact a[href="mailto:${email}"]`),
    ).toBeInTheDocument()
    for (const id of ["about", "skills", "projects", "contact"]) {
      expect(container.querySelector(`section#${id}`)).toBeInTheDocument()
    }
    expect(screen.getAllByText("Open to New Opportunities")).toHaveLength(2) // hero and Contact
    expect(screen.queryByText(/Couldn.t load/)).not.toBeInTheDocument()
  });

  it("still renders, with fallbacks, when every request fails", async () => {
    getData.mockResolvedValue(null);

    const { container } = render(await Home());

    expect(screen.getByRole("heading", { level: 1, name: "Hi, I'm Jamil" })).toBeInTheDocument();
    expect(screen.getByText(/Couldn.t load this section/)).toBeInTheDocument();
    expect(screen.getByText(/Couldn.t load skills/)).toBeInTheDocument();
    expect(screen.getByText(/Couldn.t load projects/)).toBeInTheDocument();
    expect(container.querySelector("section#contact form")).toBeInTheDocument();
  });
});

describe("generateMetadata", () => {
  it("builds the title and Open Graph fields from the summary", async () => {
    getData.mockResolvedValue(summary);

    const metadata = await generateMetadata();

    expect(getData).toHaveBeenCalledWith("dashboard/summary");
    expect(metadata).toEqual({
      title: "Jamil Hasan — Full Stack Developer",
      openGraph: {
        title: "Jamil Hasan — Full Stack Developer",
        description: summary.description,
        type: "website",
      },
    });
  });

  it("uses 'Web Developer' when the summary has no subtitle", async () => {
    getData.mockResolvedValue({ ...summary, subtitle: undefined });
    const metadata = await generateMetadata();
    expect(metadata.title).toBe("Jamil Hasan — Web Developer");
  });

  it("leaves images to opengraph-image.jsx, even when the summary has a picture", async () => {
    getData.mockResolvedValue(summary);
    const metadata = await generateMetadata();
    expect(summary.picture).toBeTruthy();
    expect(metadata.openGraph).not.toHaveProperty("images");
  });

  it("falls back to defaults when the summary is unavailable", async () => {
    getData.mockResolvedValue(null);

    const metadata = await generateMetadata();

    expect(metadata).not.toHaveProperty("title");
    expect(metadata.openGraph).toEqual({
      title: "Jamil — Full Stack Web Developer",
      description: undefined,
      type: "website",
    });
  });
});

describe("Home section order", () => {
  it("puts Projects straight after the hero", async () => {
    getData.mockImplementation(async (path) => apiData[path]);
    const { container } = render(await Home());
    const ids = [...container.querySelectorAll("section[id]")].map((s) => s.id);
    expect(ids).toEqual(["projects", "about", "skills", "contact"]);
  });
});
