import { render, screen } from "@testing-library/react";
import Projects from "@/components/sections/Projects";
import { projects } from "@tests/fixtures";

describe("Projects", () => {
  it("renders one card per project", () => {
    render(<Projects projects={projects} />);
    expect(screen.getAllByRole("article")).toHaveLength(projects.length);
    expect(screen.getAllByRole("button", { name: "Details" })).toHaveLength(projects.length);
  });

  it("renders no cards for an empty list", () => {
    render(<Projects projects={[]} />);
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(screen.queryByText(/Couldn.t load/)).not.toBeInTheDocument();
  });

  it.each([null, undefined, "oops"])("shows a load error for %p", (value) => {
    render(<Projects projects={value} />);
    expect(screen.getByText(/Couldn.t load projects/)).toBeInTheDocument();
  });
});
