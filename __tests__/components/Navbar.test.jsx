import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Navbar from "@/components/Navbar";
import Providers from "@/components/Providers";
import { navLinks } from "@/lib/site";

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
});
