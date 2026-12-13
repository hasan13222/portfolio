import { render, screen } from "@testing-library/react";
import Hero from "@/components/sections/Hero";
import { cvPath, socialLinks } from "@/lib/site";
import { summary } from "@tests/fixtures";

describe("Hero", () => {
  it("shows the title, subtitle and description from the summary", () => {
    render(<Hero summary={summary} />);
    expect(screen.getByRole("heading", { level: 1, name: summary.title })).toBeInTheDocument();
    expect(screen.getByText(summary.subtitle)).toBeInTheDocument();
    expect(screen.getByText(summary.description)).toBeInTheDocument();
  });

  it("falls back to a default greeting when the summary is null", () => {
    render(<Hero summary={null} />);
    expect(screen.getByRole("heading", { level: 1, name: "Hi, I'm Jamil" })).toBeInTheDocument();
  });

  it("renders the portrait only when a picture is set", () => {
    const { rerender } = render(<Hero summary={summary} />);
    expect(screen.getByAltText("Portrait of Jamil")).toBeInTheDocument();

    rerender(<Hero summary={{ ...summary, picture: undefined }} />);
    expect(screen.queryByAltText("Portrait of Jamil")).not.toBeInTheDocument();
  });

  it("offers the CV as a download", () => {
    render(<Hero summary={null} />);
    const link = screen.getByRole("link", { name: "Download CV" });
    expect(link).toHaveAttribute("href", cvPath);
    expect(link).toHaveAttribute("download");
  });

  it("renders every social link", () => {
    render(<Hero summary={null} />);
    for (const { label, href } of socialLinks) {
      expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
  });
});
