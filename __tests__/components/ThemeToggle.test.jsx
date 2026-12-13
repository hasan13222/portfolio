import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useTheme } from "next-themes";
import ThemeToggle from "@/components/ThemeToggle";

jest.mock("next-themes", () => ({ useTheme: jest.fn() }));

const setTheme = jest.fn();

const renderWithTheme = (resolvedTheme) => {
  useTheme.mockReturnValue({ resolvedTheme, setTheme });
  return render(<ThemeToggle />);
};

afterEach(() => {
  setTheme.mockReset();
});

describe("ThemeToggle", () => {
  it("offers to switch to light when the theme is dark", () => {
    const { container } = renderWithTheme("dark");
    expect(screen.getByRole("button", { name: "Switch to light theme" })).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("offers to switch to dark when the theme is light", () => {
    renderWithTheme("light");
    expect(screen.getByRole("button", { name: "Switch to dark theme" })).toBeInTheDocument();
  });

  it("switches to light when clicked in dark mode", async () => {
    const user = userEvent.setup();
    renderWithTheme("dark");
    await user.click(screen.getByRole("button"));
    expect(setTheme).toHaveBeenCalledWith("light");
  });

  it("switches to dark when clicked in light mode", async () => {
    const user = userEvent.setup();
    renderWithTheme("light");
    await user.click(screen.getByRole("button"));
    expect(setTheme).toHaveBeenCalledWith("dark");
  });

  it("shows different icons for the two themes", () => {
    const dark = renderWithTheme("dark").container.querySelector("svg").innerHTML;
    const light = renderWithTheme("light").container.querySelector("svg").innerHTML;
    expect(dark).not.toBe(light);
  });

  it("hands control back to the device when the chosen theme matches it", async () => {
    const user = userEvent.setup();
    useTheme.mockReturnValue({ resolvedTheme: "light", systemTheme: "dark", setTheme });
    render(<ThemeToggle />);
    await user.click(screen.getByRole("button"));
    expect(setTheme).toHaveBeenCalledWith("system");
  });

  it("crossfades the switch in a View Transition where supported", async () => {
    const user = userEvent.setup();
    document.startViewTransition = jest.fn((callback) => callback());
    try {
      renderWithTheme("light");
      await user.click(screen.getByRole("button"));
      expect(document.startViewTransition).toHaveBeenCalledTimes(1);
      expect(setTheme).toHaveBeenCalledWith("dark");
    } finally {
      delete document.startViewTransition;
    }
  });

  it("names itself in a tooltip hidden from assistive technology", () => {
    renderWithTheme("light");
    expect(screen.getByText("Dark theme")).toHaveAttribute("aria-hidden", "true");
  });
});
