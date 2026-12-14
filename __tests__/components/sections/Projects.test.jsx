import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FILTER_EVENT } from "@/lib/skills";
import Projects from "@/components/sections/Projects";
import { revealOrder } from "@/components/sections/ProjectGrid";
import { projects } from "@tests/fixtures";

describe("Projects", () => {
  it("renders one card per project, each with a way to open its details", () => {
    render(<Projects projects={projects} />);
    expect(screen.getAllByRole("article")).toHaveLength(projects.length);
    for (const { name } of projects) {
      expect(screen.getByRole("button", { name: new RegExp(`of ${name}$`) })).toBeInTheDocument();
    }
  });

  it("stacks the cards in order, each in its own sticky slot a step above the next", () => {
    const { container } = render(<Projects projects={projects} />);
    const items = [...container.querySelectorAll("[data-stack] > [data-stack-item]")];
    expect(items).toHaveLength(projects.length);
    items.forEach((item, i) => {
      expect(item.style.zIndex).toBe(String(i + 1));
      expect(item.querySelector("h3")).toHaveTextContent(projects[i].name);
    });
  });

  it("features the first project: its highlights and the teal Live site", () => {
    const list = [0, 1].map((i) => ({ _id: `p${i}`, name: `P${i}`, live_link: "https://x.dev", features: "One_bTwo" }));
    render(<Projects projects={list} />);
    const [first, second] = screen.getAllByRole("article");
    expect(first.querySelector("a[href='https://x.dev']")).toHaveClass("bg-accent");
    expect(second.querySelector("a[href='https://x.dev']")).not.toHaveClass("bg-accent");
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

  it("narrows to the projects built with a skill, and can show all again", async () => {
    const user = userEvent.setup();
    const list = [
      { _id: "a", name: "Alpha", stack: "React" },
      { _id: "b", name: "Beta", stack: "Vue" },
      { _id: "c", name: "Gamma", stack: ["react", "Node.js"] },
    ];
    render(<Projects projects={list} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    act(() => window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: "React" })));
    expect(screen.getByRole("status")).toHaveTextContent("Showing 2 projects built with React");
    const names = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(names).toEqual(expect.arrayContaining(["Alpha", "Gamma"]));
    expect(names).not.toContain("Beta");
    for (const article of screen.getAllByRole("article")) expect(article.querySelector("a.bg-accent")).toBeNull();

    act(() => window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: "Vue" })));
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1 project built with Vue");

    await user.click(screen.getByRole("button", { name: "Show all projects" }));
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("glides the cards back to the full grid in a View Transition when the filter is cleared", async () => {
    const user = userEvent.setup();
    document.startViewTransition = jest.fn((callback) => callback());
    try {
      render(<Projects projects={projects} />);
      act(() => window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: "React" })));
      expect(document.startViewTransition).not.toHaveBeenCalled(); // the grid is off screen then
      await user.click(screen.getByRole("button", { name: "Show all projects" }));
      expect(document.startViewTransition).toHaveBeenCalledTimes(1);
      expect(screen.getAllByRole("article")).toHaveLength(projects.length);
    } finally {
      delete document.startViewTransition;
    }
  });

  it("gives each card a transition name, applied only while a grid transition runs", () => {
    render(<Projects projects={[{ _id: "1a", name: "Alpha" }]} />);
    const article = screen.getByRole("article");
    expect(article).toHaveAttribute("data-vt-card");
    expect(article.style.getPropertyValue("--vt-name")).toBe("project-1a");
  });

  it("ignores a filter event without a skill", () => {
    render(<Projects projects={projects} />);
    act(() => window.dispatchEvent(new CustomEvent(FILTER_EVENT)));
    expect(screen.getAllByRole("article")).toHaveLength(projects.length);
  });

  it("shows the first four on phones, then reveals the rest on request", async () => {
    const many = Array.from({ length: 6 }, (_, i) => ({ ...projects[0], _id: `m${i}`, name: `App ${i}` }));
    const user = userEvent.setup();
    render(<Projects projects={many} />);
    // The card's stack slot is what hides, so no empty slot is left behind.
    const hidden = () => screen.getAllByRole("article").filter((card) => card.closest("[data-stack-item]").classList.contains("max-sm:hidden"));
    expect(hidden()).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Show 2 more projects" }));
    expect(hidden()).toHaveLength(0);
    // Focus lands on the first card the button revealed, not the top of the page.
    expect(screen.getByRole("heading", { level: 3, name: "App 4" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: /more project/ })).not.toBeInTheDocument();
  });

  it("says 'project' for a single hidden card, and shows no button when nothing is hidden", () => {
    const five = Array.from({ length: 5 }, (_, i) => ({ ...projects[0], _id: `f${i}`, name: `App ${i}` }));
    const { unmount } = render(<Projects projects={five} />);
    expect(screen.getByRole("button", { name: "Show 1 more project" })).toBeInTheDocument();
    unmount();
    render(<Projects projects={five.slice(0, 4)} />);
    expect(screen.queryByRole("button", { name: /more project/ })).not.toBeInTheDocument();
  });

  it("rises each card in on its own as it scrolls into view", () => {
    const list = [0, 1, 2, 3, 4].map((i) => ({ _id: `p${i}`, name: `P${i}` }));
    render(<Projects projects={list} />);
    const cards = screen.getAllByRole("article");
    for (const card of cards) expect(card).toHaveAttribute("data-reveal", "");
    expect(cards.map((c) => c.style.getPropertyValue("--reveal-i"))).toEqual(["0", "0", "0", "0", "0"]);
    // The transition name is kept alongside.
    expect(cards[0].style.getPropertyValue("--vt-name")).toBe("project-p0");
  });

  it("stops waiting to reveal cards for good once the grid is filtered or expanded", async () => {
    const user = userEvent.setup();
    const list = [
      { _id: "a", name: "Alpha", stack: "React" },
      { _id: "b", name: "Beta", stack: "Vue" },
    ];
    render(<Projects projects={list} />);
    act(() => window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: "React" })));
    expect(screen.getByRole("article")).not.toHaveAttribute("data-reveal");

    await user.click(screen.getByRole("button", { name: "Show all projects" }));
    for (const card of screen.getAllByRole("article")) {
      expect(card).not.toHaveAttribute("data-reveal");
      expect(card.style.getPropertyValue("--reveal-i")).toBe("");
    }
  });

  it("orders the reveal stagger, or none once touched", () => {
    expect([0, 1, 2, 3, 4].map((i) => revealOrder(i, false))).toEqual([0, 0, 0, 0, 0]);
    expect(revealOrder(2, true)).toBeNull();
  });
});
