import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Navbar from "@/components/Navbar";
import Providers from "@/components/Providers";
import { cvLabel, cvPath, navLinks } from "@/lib/site";

const renderNavbar = () =>
  render(
    <Providers>
      <Navbar />
    </Providers>
  );

const mobileMenu = () => document.getElementById("mobile-menu");

describe("Navbar", () => {
  it("renders every nav link and the theme toggle", () => {
    renderNavbar();
    const nav = screen.getByRole("navigation", { name: "Main" });
    for (const { label, href } of navLinks) {
      expect(within(nav).getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
    expect(screen.getByRole("button", { name: /Switch to (dark|light) theme/ })).toBeInTheDocument();
  });

  it("toggles the mobile menu with the menu button", async () => {
    const user = userEvent.setup();
    renderNavbar();

    const button = screen.getByRole("button", { name: "Open menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-controls", "mobile-menu");
    expect(mobileMenu()).not.toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAccessibleName("Close menu");
    expect(mobileMenu()).toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(mobileMenu()).not.toBeInTheDocument();
  });

  it("closes the mobile menu when a link in it is clicked", async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.click(within(mobileMenu()).getByRole("link", { name: navLinks[0].label }));

    expect(mobileMenu()).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the mobile menu when the site name is clicked", async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.click(screen.getByRole("link", { name: /Jamil/ }));

    expect(mobileMenu()).not.toBeInTheDocument();
  });

  it("offers the CV download in the bar and in the mobile menu", async () => {
    const user = userEvent.setup();
    renderNavbar();
    expect(screen.getByRole("link", { name: "CV" })).toHaveAttribute("href", cvPath);

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const link = within(mobileMenu()).getByRole("link", { name: cvLabel });
    expect(link).toHaveAttribute("download");
    link.addEventListener("click", (e) => e.preventDefault()); // jsdom can't follow a download
    await user.click(link);
    expect(mobileMenu()).not.toBeInTheDocument();
  });

  it("moves focus into the mobile menu when it opens", async () => {
    const user = userEvent.setup();
    renderNavbar();
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(within(mobileMenu()).getAllByRole("link")[0]).toHaveFocus();
  });

  it("closes the mobile menu on Escape and returns focus to the menu button", async () => {
    const user = userEvent.setup();
    renderNavbar();
    await user.click(screen.getByRole("button", { name: "Open menu" }));

    await user.keyboard("{Escape}");

    expect(mobileMenu()).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus();
  });

  it("ignores other keys and clicks inside the header", async () => {
    const user = userEvent.setup();
    renderNavbar();
    await user.click(screen.getByRole("button", { name: "Open menu" }));

    await user.keyboard("a");
    fireEvent.pointerDown(mobileMenu());

    expect(mobileMenu()).toBeInTheDocument();
  });

  it("closes the mobile menu on a click outside the header", async () => {
    const user = userEvent.setup();
    renderNavbar();
    await user.click(screen.getByRole("button", { name: "Open menu" }));

    fireEvent.pointerDown(document.body);

    expect(mobileMenu()).not.toBeInTheDocument();
  });
});

describe("Navbar active section", () => {
  const ids = navLinks.map(({ href }) => href.slice(1));
  const vh = () => window.innerHeight;

  beforeEach(() => {
    // Run each animation frame at once, so a scroll updates the nav synchronously.
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb();
      return 0;
    });
    document.body.insertAdjacentHTML("beforeend", ids.map((id) => `<section id="${id}"></section>`).join(""));
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 5000 });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document.querySelectorAll("body > section").forEach((el) => el.remove());
    delete window.scrollY;
  });

  // Places each section's top (px from the viewport top), then fires a scroll.
  const scrollTo = (tops, { atBottom = false } = {}) => {
    for (const id of ids) {
      document.getElementById(id).getBoundingClientRect = () => ({ top: tops[id] ?? vh() * 2 });
    }
    window.scrollY = atBottom ? 5000 - vh() : 1000;
    act(() => window.dispatchEvent(new Event("scroll")));
  };
  const current = () =>
    within(screen.getByRole("navigation", { name: "Main" }))
      .queryAllByRole("link")
      .filter((a) => a.getAttribute("aria-current"))
      .map((a) => a.textContent);

  it("marks the last section whose top has passed the reading line", () => {
    renderNavbar();
    scrollTo({ [ids[0]]: -900, [ids[1]]: vh() * 0.2, [ids[2]]: vh() * 0.9 });
    expect(current()).toEqual([navLinks[1].label]);
  });

  it("marks no section over the hero, and the last section at the bottom of the page", () => {
    renderNavbar();
    scrollTo({ [ids[0]]: vh() * 0.6 });
    expect(current()).toEqual([]);

    scrollTo({ [ids[0]]: -3000, [ids[1]]: -2000, [ids[2]]: -1000, [ids[3]]: vh() * 0.5 }, { atBottom: true });
    expect(current()).toEqual([navLinks.at(-1).label]);
  });

  it("keeps the section a nav click scrolled to, while the smooth scroll is still settling", () => {
    // Regression: the first section's top sits just above the reading line mid-scroll, which
    // used to clear the highlight and never set it again.
    renderNavbar();
    scrollTo({ [ids[0]]: vh() * 0.29 });
    expect(current()).toEqual([navLinks[0].label]);
    scrollTo({ [ids[0]]: vh() * 0.1 });
    expect(current()).toEqual([navLinks[0].label]);
  });

  it("marks the current section in the mobile menu too", async () => {
    const user = userEvent.setup();
    renderNavbar();
    scrollTo({ [ids[0]]: -2000, [ids[1]]: -1000, [ids[2]]: 0 });
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(within(mobileMenu()).getByRole("link", { name: navLinks[2].label })).toHaveAttribute("aria-current", "location");
  });

  it("only schedules one frame per burst of scrolls, and stops listening on unmount", () => {
    window.requestAnimationFrame.mockImplementation(() => 7);
    const cancel = jest.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    const { unmount } = renderNavbar();
    act(() => {
      window.dispatchEvent(new Event("scroll"));
      window.dispatchEvent(new Event("resize"));
    });
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(1);
    unmount();
    expect(cancel).toHaveBeenCalledWith(7);
  });
});
