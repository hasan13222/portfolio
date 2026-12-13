import { render, screen } from "@testing-library/react";
import Footer from "@/components/Footer";
import { fullName, newTabNote, role, socialLinks } from "@/lib/site";

describe("Footer", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("shows the current year, full name and role", () => {
    jest.useFakeTimers().setSystemTime(new Date("2031-03-01T00:00:00Z"));
    const { container } = render(<Footer />);
    expect(container.querySelector("footer p")).toHaveTextContent(`© 2031 ${fullName} · ${role}`);
  });

  it("renders every social link", () => {
    render(<Footer />);
    for (const { label, href } of socialLinks) {
      expect(screen.getByRole("link", { name: `${label} ${newTabNote}` })).toHaveAttribute("href", href);
      expect(screen.getByText(label)).toHaveAttribute("aria-hidden", "true"); // visible tooltip
    }
  });
});
