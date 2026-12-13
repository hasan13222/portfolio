import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProjectCard from "@/components/sections/ProjectCard";
import { projects } from "@tests/fixtures";

const [full, minimal] = projects;

// The dialog is closed by default, so query it (and its contents) with { hidden: true }.
const getDialog = (container) => container.querySelector("dialog");

afterEach(() => {
  document.body.style.overflow = "";
});

describe("ProjectCard", () => {
  it("shows the name, description and screenshot", () => {
    render(<ProjectCard project={full} />);
    expect(screen.getByRole("heading", { level: 3, name: full.name })).toBeInTheDocument();
    expect(screen.getByAltText(`Screenshot of ${full.name}`)).toBeInTheDocument();
  });

  it("opens the details dialog and locks page scroll", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectCard project={full} />);
    const dialog = getDialog(container);
    expect(dialog.open).toBe(false);

    await user.click(screen.getByRole("button", { name: "Details" }));

    expect(dialog.open).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("does nothing when Details is clicked while already open", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectCard project={full} />);
    const dialog = getDialog(container);
    const showModal = jest.spyOn(dialog, "showModal");

    await user.click(screen.getByRole("button", { name: "Details" }));
    await user.click(screen.getByRole("button", { name: "Details" }));

    expect(showModal).toHaveBeenCalledTimes(1);
  });

  it("closes with the Close button and restores page scroll", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectCard project={full} />);
    const dialog = getDialog(container);

    await user.click(screen.getByRole("button", { name: "Details" }));
    await user.click(within(dialog).getByRole("button", { name: "Close" }));

    expect(dialog.open).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });

  it("closes when the backdrop is clicked, but not when the content is", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectCard project={full} />);
    const dialog = getDialog(container);
    await user.click(screen.getByRole("button", { name: "Details" }));

    fireEvent.click(within(dialog).getByText("Features"));
    expect(dialog.open).toBe(true);

    fireEvent.click(dialog);
    expect(dialog.open).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });

  it("splits features on the _b separator", () => {
    const { container } = render(<ProjectCard project={full} />);
    const items = within(getDialog(container)).getAllByRole("listitem", { hidden: true });
    expect(items.map((li) => li.textContent)).toEqual(["Cart and checkout", "Stripe payments", "Admin dashboard"]);
  });

  it("shows the live and source links when present", () => {
    const { container } = render(<ProjectCard project={full} />);
    expect(screen.getByRole("link", { name: "Live" })).toHaveAttribute("href", full.live_link);
    const dialog = within(getDialog(container));
    expect(dialog.getByRole("link", { name: "Live site", hidden: true })).toHaveAttribute("href", full.live_link);
    expect(dialog.getByRole("link", { name: "Source code", hidden: true })).toHaveAttribute("href", full.code_link);
  });

  it("leaves out links, screenshot and features when the project has none", () => {
    const { container } = render(<ProjectCard project={minimal} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(within(getDialog(container)).queryByText("Features")).not.toBeInTheDocument();
  });
});
