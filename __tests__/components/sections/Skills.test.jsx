import { render, screen, within } from "@testing-library/react";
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

  it("groups skills by layer under a heading each", () => {
    render(<Skills skills={skills} />);
    const frontend = screen.getByRole("heading", { level: 3, name: "Frontend" });
    const backend = screen.getByRole("heading", { level: 3, name: "Backend" });
    expect(within(frontend.parentElement).getByText("React")).toBeInTheDocument();
    expect(within(backend.parentElement).getByText("Node.js")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 3, name: "Data" })).not.toBeInTheDocument();
  });

  it("shows corrected display names for the backend's titles", () => {
    render(<Skills skills={[{ _id: "n", title: "nodejs", type: "programming" }]} />);
    expect(screen.getByText("Node.js")).toBeInTheDocument();
    expect(screen.queryByText("nodejs")).not.toBeInTheDocument();
  });

  it("does not hide descriptions in hover-only tooltips", () => {
    render(<Skills skills={skills} />);
    expect(screen.getByText("React").closest("li")).not.toHaveAttribute("title");
  });

  it.each([null, undefined, { data: [] }])("shows a load error for %p", (value) => {
    render(<Skills skills={value} />);
    expect(screen.getByText(/Couldn.t load skills/)).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
