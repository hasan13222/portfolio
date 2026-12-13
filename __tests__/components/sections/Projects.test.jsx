import { render, screen } from "@testing-library/react";
import Projects from "@/components/sections/Projects";
import { projects } from "@tests/fixtures";

describe("Projects", () => {
  it("renders one card per project, each with a way to open its details", () => {
    render(<Projects projects={projects} />);
    expect(screen.getAllByRole("article")).toHaveLength(projects.length);
    for (const { name } of projects) {
      expect(screen.getByRole("button", { name: new RegExp(`of ${name}$`) })).toBeInTheDocument();
    }
  });

  it("features the first project across the full width", () => {
    render(<Projects projects={projects} />);
    const [first, second] = screen.getAllByRole("article");
    expect(first).toHaveClass("sm:col-span-2");
    expect(second).not.toHaveClass("sm:col-span-2");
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
