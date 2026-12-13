import { render, screen } from "@testing-library/react";
import Section, { LoadError } from "@/components/Section";

describe("Section", () => {
  it("renders the id, eyebrow, title and children", () => {
    const { container } = render(
      <Section id="skills" eyebrow="Skills" title="Technologies">
        <p>child content</p>
      </Section>
    );
    expect(container.querySelector("section#skills")).toBeInTheDocument();
    expect(screen.getByText("Skills")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Technologies" })).toBeInTheDocument();
    expect(screen.getByText("child content")).toBeInTheDocument();
  });

  it("leaves out the eyebrow and title when not given", () => {
    render(<Section id="plain">body</Section>);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("LoadError", () => {
  it("names what failed to load", () => {
    render(<LoadError what="projects" />);
    expect(screen.getByText(/Couldn.t load projects right now/)).toBeInTheDocument();
  });
});
