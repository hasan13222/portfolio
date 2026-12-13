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
  let callback;
  const observe = jest.fn();
  const disconnect = jest.fn();

  beforeEach(() => {
    global.IntersectionObserver = jest.fn((cb) => {
      callback = cb;
      return { observe, disconnect };
    });
    document.body.insertAdjacentHTML(
      "beforeend",
      navLinks.map(({ href }) => `<section id="${href.slice(1)}"></section>`).join("")
    );
  });

  afterEach(() => {
    delete global.IntersectionObserver;
    document.querySelectorAll("body > section").forEach((el) => el.remove());
    observe.mockClear();
    disconnect.mockClear();
  });

  it("observes every section and marks the one in view as the current location", () => {
    const { unmount } = renderNavbar();
    expect(observe).toHaveBeenCalledTimes(navLinks.length);
    const nav = screen.getByRole("navigation", { name: "Main" });

    act(() => callback([{ isIntersecting: false, target: { id: "about" } }]));
    expect(within(nav).getByRole("link", { name: "About" })).not.toHaveAttribute("aria-current");

    act(() => callback([{ isIntersecting: true, target: { id: "about" } }]));
    expect(within(nav).getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "location");
    expect(within(nav).getByRole("link", { name: "Projects" })).not.toHaveAttribute("aria-current");

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("marks the current section in the mobile menu too", async () => {
    const user = userEvent.setup();
    renderNavbar();
    act(() => callback([{ isIntersecting: true, target: { id: "skills" } }]));
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(within(mobileMenu()).getByRole("link", { name: "Skills" })).toHaveAttribute("aria-current", "location");
  });
});

