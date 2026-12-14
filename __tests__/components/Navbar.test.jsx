import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Navbar, { SETTLE_MS } from "@/components/Navbar";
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
    const link = within(mobileMenu()).getByRole("link", { name: navLinks[2].label });
    expect(link).toHaveAttribute("aria-current", "location");
    expect(link).toHaveClass("bg-accent"); // the menu has no sliding pill: the link fills itself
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

  const navLink = (label) => within(screen.getByRole("navigation", { name: "Main" })).getAllByRole("link", { name: label })[0];
  const click = (el) => act(() => el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })));

  it("marks a clicked link's section at once and holds it while the smooth scroll runs", () => {
    jest.useFakeTimers({ doNotFake: ["requestAnimationFrame", "cancelAnimationFrame"] });
    renderNavbar();
    scrollTo({ [ids[0]]: vh() * 0.1 });
    expect(current()).toEqual([navLinks[0].label]);

    click(navLink(navLinks[3].label));
    expect(current()).toEqual([navLinks[3].label]);
    // Mid-scroll, the page passes another section: the highlight doesn't flash through it.
    scrollTo({ [ids[0]]: -900, [ids[1]]: vh() * 0.1 });
    act(() => jest.advanceTimersByTime(SETTLE_MS - 10));
    scrollTo({ [ids[0]]: -900, [ids[1]]: -500, [ids[2]]: vh() * 0.1 });
    expect(current()).toEqual([navLinks[3].label]);

    // The scroll settles: the scroll position decides again.
    act(() => jest.advanceTimersByTime(SETTLE_MS));
    expect(current()).toEqual([navLinks[2].label]);
    jest.useRealTimers();
  });

  it("clears the highlight for an in-page link outside the sections, and ignores other clicks", () => {
    jest.useFakeTimers({ doNotFake: ["requestAnimationFrame", "cancelAnimationFrame"] });
    renderNavbar();
    scrollTo({ [ids[0]]: vh() * 0.1 });
    click(document.body);
    expect(current()).toEqual([navLinks[0].label]);

    click(screen.getByRole("link", { name: /Jamil/ }));
    expect(current()).toEqual([]);
    jest.useRealTimers();
  });

  it("glides one teal pill beneath the bar's links to the current one", () => {
    renderNavbar();
    const pill = document.querySelector("[data-nav-pill]");
    expect(pill).toHaveAttribute("aria-hidden", "true");
    scrollTo({ [ids[0]]: vh() * 0.6 }); // over the hero: no current section, no pill
    expect(pill.style.opacity).toBe("0");

    const place = (label, left, width) => {
      const link = navLink(label);
      Object.defineProperty(link, "offsetLeft", { configurable: true, value: left });
      Object.defineProperty(link, "offsetWidth", { configurable: true, value: width });
    };
    place(navLinks[0].label, 0, 90);
    place(navLinks[1].label, 94, 70);

    // First appearance: fades in where it is, without sliding in from the left.
    scrollTo({ [ids[0]]: vh() * 0.1 });
    expect(pill.style.opacity).toBe("1");
    expect(pill.style.transform).toBe("translateX(0px)");
    expect(pill.style.width).toBe("90px");
    expect(pill).toHaveClass("transition-opacity");
    expect(pill).not.toHaveClass("transition-[transform,width,opacity]");

    // From one link to the next it glides.
    scrollTo({ [ids[0]]: -900, [ids[1]]: vh() * 0.1 });
    expect(pill.style.transform).toBe("translateX(94px)");
    expect(pill.style.width).toBe("70px");
    expect(pill).toHaveClass("transition-[transform,width,opacity]");

    // The bar's link shows white text over the pill; it has no fill of its own.
    expect(navLink(navLinks[1].label)).toHaveClass("text-white", "delay-150");
    expect(navLink(navLinks[1].label)).not.toHaveClass("bg-accent");

    scrollTo({ [ids[0]]: vh() * 0.6 });
    expect(pill.style.opacity).toBe("0");
  });

  it("re-measures the pill when the bar's size changes", () => {
    const observed = [];
    window.ResizeObserver = class {
      constructor(cb) {
        this.cb = cb;
        observed.push(this);
      }
      observe() {}
      disconnect() {}
    };
    renderNavbar();
    scrollTo({ [ids[0]]: vh() * 0.1 });
    const link = navLink(navLinks[0].label);
    Object.defineProperty(link, "offsetWidth", { configurable: true, value: 120 });
    act(() => observed.at(-1).cb());
    expect(document.querySelector("[data-nav-pill]").style.width).toBe("120px");
    delete window.ResizeObserver;
  });
});
