import { render, screen } from "@testing-library/react";
import Skills from "@/components/sections/Skills";
import { skills } from "@tests/fixtures";

describe("Skills", () => {
  it("lists only programming skills", () => {
    render(<Skills skills={skills} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("Node.js")).toBeInTheDocument();
    expect(screen.queryByText("Teamwork")).not.toBeInTheDocument();
  });

  it("shows the skill description as a tooltip", () => {
    render(<Skills skills={skills} />);
    expect(screen.getByText("React").closest("li")).toHaveAttribute("title", "UI library");
  });

  it.each([null, undefined, { data: [] }])("shows a load error for %p", (value) => {
    render(<Skills skills={value} />);
    expect(screen.getByText(/Couldn.t load skills/)).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
