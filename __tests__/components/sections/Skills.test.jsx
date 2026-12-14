import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FILTER_EVENT } from "@/lib/skills";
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

  it("lists every skill in one flat list, frontend first, with no group headings", () => {
    const mixed = [
      { _id: "b", title: "bootstrap", type: "programming" },
      { _id: "m", title: "mongodb", type: "programming" },
      { _id: "n", title: "nodejs", type: "programming" },
      { _id: "r", title: "react", type: "programming" },
    ];
    render(<Skills skills={mixed} />);
    expect(screen.getAllByRole("list")).toHaveLength(1);
    expect(screen.queryByRole("heading", { level: 3 })).not.toBeInTheDocument();
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "React",
      "Node.js",
      "MongoDB",
      "Bootstrap",
    ]);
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

  it("shows skills no project lists as plain labels, not links", () => {
    render(<Skills skills={skills} projects={[{ _id: "p", name: "No stack" }]} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("React")).toBeInTheDocument();
  });

  it("links a skill to the projects that list it, with a count, and asks the grid to filter", async () => {
    const user = userEvent.setup();
    const projectList = [
      { _id: "a", name: "A", stack: ["React", "nodejs"] },
      { _id: "b", name: "B", stack: "React" },
    ];
    const onFilter = jest.fn();
    window.addEventListener(FILTER_EVENT, onFilter);
    render(<Skills skills={skills} projects={projectList} />);

    const react = screen.getByRole("link", { name: /React.*2 projects built with React/ });
    expect(react).toHaveAttribute("href", "#projects");
    expect(screen.getByRole("link", { name: /Node\.js.*1 project built with Node\.js/ })).toBeInTheDocument();

    await user.click(react);
    expect(onFilter).toHaveBeenCalledTimes(1);
    expect(onFilter.mock.calls[0][0].detail).toBe("React");
    window.removeEventListener(FILTER_EVENT, onFilter);
  });

  it("rises the card in, then pops the chips out of it one by one", () => {
    render(<Skills skills={skills} />);
    const list = screen.getByRole("list");
    expect(list).toHaveAttribute("data-reveal", "");
    const items = screen.getAllByRole("listitem");
    for (const item of items) expect(item).toHaveAttribute("data-reveal", "chip");
    expect(items.map((li) => li.style.getPropertyValue("--reveal-i"))).toEqual(["0", "1"]);
  });
});
