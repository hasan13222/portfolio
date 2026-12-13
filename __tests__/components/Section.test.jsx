import { render, screen } from "@testing-library/react";
import Section, { LoadError } from "@/components/Section";

describe("Section", () => {
  it("renders the id, title and children", () => {
    const { container } = render(
      <Section id="skills" title="Technologies">
        <p>child content</p>
      </Section>
    );
    expect(container.querySelector("section#skills")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Technologies" })).toBeInTheDocument();
    expect(screen.getByText("child content")).toBeInTheDocument();
  });

  it("renders no label above the heading", () => {
    const { container } = render(<Section id="x" title="Title">body</Section>);
    expect(container.querySelector("section > p")).not.toBeInTheDocument();
  });

  it("leaves out the title when not given", () => {
    render(<Section id="plain">body</Section>);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
  });
});

describe("LoadError", () => {
  it("names what failed to load", () => {
    render(<LoadError what="projects" />);
    expect(screen.getByText(/Couldn.t load projects right now/)).toBeInTheDocument();
  });
});
