import { render, screen } from "@testing-library/react";
import Footer from "@/components/Footer";
import { siteName, socialLinks } from "@/lib/site";

describe("Footer", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("shows the current year and site name", () => {
    jest.useFakeTimers().setSystemTime(new Date("2031-03-01T00:00:00Z"));
    render(<Footer />);
    expect(screen.getByText(`© 2031 ${siteName}`)).toBeInTheDocument();
  });

  it("renders every social link", () => {
    render(<Footer />);
    for (const { label, href } of socialLinks) {
      expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
  });
});
