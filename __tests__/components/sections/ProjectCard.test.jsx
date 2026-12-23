import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProjectCard, { panPosition, parseFeatures, parseStack } from "@/components/sections/ProjectCard";
import { projects } from "@tests/fixtures";

const [full, minimal] = projects;

// The dialog is closed by default, so query it (and its contents) with { hidden: true }.
const getDialog = (container) => container.querySelector("dialog");
const openButton = (name) => screen.getByRole("button", { name: new RegExp(`of ${name}$`) });

afterEach(() => {
  document.body.style.overflow = "";
});

describe("ProjectCard", () => {
  it("shows the name, description and screenshot", () => {
    render(<ProjectCard project={full} />);
    expect(screen.getByRole("heading", { level: 3, name: full.name })).toBeInTheDocument();
    expect(screen.getByAltText(`Screenshot of ${full.name}`)).toBeInTheDocument();
  });

  it("names the open button after the feature count, or 'Details' without features", () => {
    const { unmount } = render(<ProjectCard project={full} />);
    expect(openButton(full.name)).toHaveAccessibleName(`See all 3 features of ${full.name}`);
    unmount();
    render(<ProjectCard project={minimal} />);
    expect(openButton(minimal.name)).toHaveAccessibleName(`Details of ${minimal.name}`);
  });

  it("opens the details dialog and locks page scroll", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectCard project={full} />);
    const dialog = getDialog(container);
    expect(dialog.open).toBe(false);

    await user.click(openButton(full.name));

    expect(dialog.open).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("labels the dialog with the project's title", () => {
    const { container } = render(<ProjectCard project={full} />);
    const labelId = getDialog(container).getAttribute("aria-labelledby");
    expect(labelId).toBeTruthy();
    expect(document.getElementById(labelId)).toHaveTextContent(full.name);
  });

  it("does nothing when opened while already open", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectCard project={full} />);
    const showModal = jest.spyOn(getDialog(container), "showModal");

    await user.click(openButton(full.name));
    await user.click(openButton(full.name));

    expect(showModal).toHaveBeenCalledTimes(1);
  });

  it("closes with the Close button and restores page scroll", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectCard project={full} />);
    const dialog = getDialog(container);

    await user.click(openButton(full.name));
    await user.click(within(dialog).getByRole("button", { name: "Close" }));

    expect(dialog.open).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });

  it("closes when the backdrop is clicked, but not when the content is", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectCard project={full} />);
    const dialog = getDialog(container);
    await user.click(openButton(full.name));

    fireEvent.click(within(dialog).getByText("Features"));
    expect(dialog.open).toBe(true);

    fireEvent.click(dialog);
    expect(dialog.open).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });

  it("lists every feature in the dialog", () => {
    const { container } = render(<ProjectCard project={full} />);
    const dialog = getDialog(container);
    const list = within(dialog).getByText("Features").nextElementSibling;
    expect([...list.querySelectorAll("li")].map((li) => li.textContent)).toEqual([
      "Cart and checkout",
      "Stripe payments",
      "Admin dashboard",
    ]);
  });

  it("shows up to three feature highlights on every card, featured or not", () => {
    const many = { ...full, features: "a_b b_b c_b d_b e" };
    const { container, rerender } = render(<ProjectCard project={many} featured />);
    const card = container.querySelector("article");
    const outsideDialog = () => [...card.querySelectorAll(":scope > div li")].map((li) => li.textContent);
    expect(outsideDialog()).toEqual(["a", "b", "c"]);

    rerender(<ProjectCard project={many} />);
    expect(outsideDialog()).toEqual(["a", "b", "c"]);
  });

  it("shows the full description on every card, never clamped", () => {
    const { container, rerender } = render(<ProjectCard project={full} featured />);
    const description = () => container.querySelector("article > div:not(:first-child) p");
    expect(description()).toHaveTextContent(full.description);
    expect(description().className).not.toMatch(/line-clamp|flex-1/);

    rerender(<ProjectCard project={full} />);
    expect(description()).toHaveTextContent(full.description);
    expect(description().className).not.toMatch(/line-clamp|flex-1/);
  });

  it("shows the live site, and never a source code link, on the card and in the dialog", () => {
    const { container } = render(<ProjectCard project={full} />);
    const card = container.querySelector("article > div:not(:first-child)");
    expect(within(card).getByRole("link", { name: "Live site (opens in new tab)" })).toHaveAttribute("href", full.live_link);
    expect(within(card).queryByRole("link", { name: /source code/i })).toBeNull();
    const dialog = within(getDialog(container));
    expect(dialog.getByRole("link", { name: "Live site (opens in new tab)", hidden: true })).toHaveAttribute("href", full.live_link);
    expect(dialog.queryByRole("link", { name: /source code/i, hidden: true })).toBeNull();
    expect(container.querySelector(`a[href="${full.code_link}"]`)).toBeNull();
  });

  it("shows the stack when the project has one", () => {
    render(<ProjectCard project={{ ...full, stack: "Next.js, MongoDB" }} />);
    expect(screen.getAllByRole("list", { name: "Built with", hidden: true })).toHaveLength(2);
    expect(screen.getAllByText("MongoDB", { selector: "li" }).length).toBeGreaterThan(0);
  });

  it("leaves out links, screenshot, stack and features when the project has none", () => {
    const { container } = render(<ProjectCard project={minimal} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Built with", hidden: true })).not.toBeInTheDocument();
    expect(within(getDialog(container)).queryByText("Features")).not.toBeInTheDocument();
  });
});

describe("parseFeatures", () => {
  it("splits on _b and drops blanks", () => {
    expect(parseFeatures(" a _b _b b ")).toEqual(["a", "b"]);
  });
  it.each([undefined, null, 3])("returns [] for %p", (value) => {
    expect(parseFeatures(value)).toEqual([]);
  });
});

describe("parseStack", () => {
  it("accepts an array or a comma-separated string", () => {
    expect(parseStack([" React ", "", "Node"])).toEqual(["React", "Node"]);
    expect(parseStack("React, ,Node")).toEqual(["React", "Node"]);
  });
  it.each([undefined, null, 3])("returns [] for %p", (value) => {
    expect(parseStack(value)).toEqual([]);
  });

  it("moves focus to the Close button when the dialog opens", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectCard project={full} />);
    await user.click(openButton(full.name));
    expect(within(getDialog(container)).getByRole("button", { name: "Close", hidden: true })).toHaveFocus();
  });

  it("fills Live site with teal only on the featured card and in the dialog", () => {
    const live = (container) =>
      within(container.querySelector("article > div:not(:first-child)")).getByRole("link", { name: /Live site/ });
    const { container, rerender } = render(<ProjectCard project={full} featured />);
    expect(live(container)).toHaveClass("bg-accent");
    expect(within(getDialog(container)).getByRole("link", { name: /Live site/, hidden: true })).toHaveClass("bg-accent");

    rerender(<ProjectCard project={full} />);
    expect(live(container)).not.toHaveClass("bg-accent");
  });

  it("lays out the same way featured or not, so stacked cards line up", () => {
    const { container, rerender } = render(<ProjectCard project={full} featured />);
    const layout = () => container.querySelector("article").className;
    const featured = layout();
    rerender(<ProjectCard project={full} />);
    expect(layout()).toBe(featured);
    expect(layout()).toContain("lg:flex-row");
  });

  it("shows a wider, shorter screenshot on tablets, where it sits above the text", () => {
    const { container } = render(<ProjectCard project={full} />);
    const well = container.querySelector("article img").parentElement;
    expect(well).toHaveClass("aspect-[16/10]", "sm:aspect-[2/1]", "lg:aspect-[16/10]");
  });
});

describe("screenshot pan", () => {
  const originalMatchMedia = window.matchMedia;
  const allowPointer = (matches) => {
    window.matchMedia = jest.fn(() => ({ matches }));
  };
  const well = () => screen.getByAltText(`Screenshot of ${full.name}`).parentElement;
  const move = (el, init) => {
    // jsdom has no PointerEvent, so add pointerType to a plain one.
    const e = new MouseEvent("pointermove", { bubbles: true, ...init });
    Object.defineProperty(e, "pointerType", { value: init.pointerType });
    act(() => {
      el.dispatchEvent(e);
      jest.advanceTimersByTime(20); // one animation frame
    });
  };

  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
    window.matchMedia = originalMatchMedia;
  });

  it("pans the screenshot toward a mouse pointer and eases back when it leaves", () => {
    allowPointer(true);
    render(<ProjectCard project={full} />);
    const el = well();
    el.getBoundingClientRect = () => ({ left: 100, top: 50, width: 400, height: 250 });

    move(el, { clientX: 400, clientY: 300, pointerType: "mouse" });
    expect(el.style.getPropertyValue("--px")).toBe("75%");
    expect(el.style.getPropertyValue("--py")).toBe("100%");

    fireEvent.pointerLeave(el);
    expect(el.style.getPropertyValue("--px")).toBe("");
    expect(el.style.getPropertyValue("--py")).toBe("");
  });

  it("follows a pen as well as a mouse", () => {
    allowPointer(true);
    render(<ProjectCard project={full} />);
    const el = well();
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 });
    move(el, { clientX: 50, clientY: 50, pointerType: "pen" });
    expect(el.style.getPropertyValue("--px")).toBe("25%");
  });

  it("doesn't pan for touch, or when reduced motion or a coarse pointer turns it off", () => {
    allowPointer(true);
    const { unmount } = render(<ProjectCard project={full} />);
    move(well(), { clientX: 10, clientY: 10, pointerType: "touch" });
    expect(well().style.getPropertyValue("--px")).toBe("");
    unmount();

    allowPointer(false);
    render(<ProjectCard project={full} />);
    move(well(), { clientX: 10, clientY: 10, pointerType: "mouse" });
    expect(well().style.getPropertyValue("--px")).toBe("");
  });

  it("uses the pan position for the screenshot, starting at the left-top crop", () => {
    render(<ProjectCard project={full} />);
    expect(screen.getByAltText(`Screenshot of ${full.name}`).className).toContain(
      "[object-position:var(--px,0%)_var(--py,0%)]"
    );
  });
});

describe("panPosition", () => {
  const rect = { left: 100, top: 50, width: 200, height: 100 };

  it("gives the pointer's place in the box as percentages", () => {
    expect(panPosition(150, 75, rect)).toEqual({ x: 25, y: 25 });
  });

  it("clamps a pointer outside the box and rounds to 0.1%", () => {
    expect(panPosition(0, 500, rect)).toEqual({ x: 0, y: 100 });
    expect(panPosition(100 + 200 / 3, 50, rect)).toEqual({ x: 33.3, y: 0 });
  });

  it("returns the left-top crop for an empty box", () => {
    expect(panPosition(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual({ x: 0, y: 0 });
  });
});
