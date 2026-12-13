import { render, screen } from "@testing-library/react";
import Hero from "@/components/sections/Hero";
import { availabilityLabel, cvLabel, cvPath, newTabNote, socialLinks } from "@/lib/site";
import { projects, summary } from "@tests/fixtures";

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

  it("moulds the portrait, then its ring, then the actions out of the clay, unless motion is reduced", () => {
    render(<Hero summary={summary} />);
    const ring = screen.getByAltText("Portrait of Jamil").parentElement;
    const disc = ring.parentElement;
    const contact = screen.getByRole("link", { name: "Contact me" });
    for (const el of [disc, ring, contact]) expect(el).toHaveClass("animate-mould", "motion-reduce:animate-none");
    const delays = [disc, ring, contact].map((el) => parseInt(el.style.animationDelay, 10));
    expect(delays).toEqual([...delays].sort((a, b) => a - b));
    expect(delays[0]).toBe(0);
  });

  it("marks the portrait disc for the breathing clay-light glow", () => {
    render(<Hero summary={summary} />);
    const disc = screen.getByAltText("Portrait of Jamil").parentElement.parentElement;
    expect(disc).toHaveClass("clay-glow");
    expect(disc).toHaveAttribute("data-glow");
  });

  it("offers the CV as a labelled PDF download", () => {
    render(<Hero summary={null} />);
    const link = screen.getByRole("link", { name: cvLabel });
    expect(link).toHaveAttribute("href", cvPath);
    expect(link).toHaveAttribute("download");
  });

  it("shows only the professional social links", () => {
    render(<Hero summary={null} />);
    for (const { label, href, inHero } of socialLinks) {
      const name = `${label} ${newTabNote}`;
      if (inHero) expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
      else expect(screen.queryByRole("link", { name })).not.toBeInTheDocument();
    }
  });

  it("links to the work with a count of live projects", () => {
    const { rerender } = render(<Hero summary={summary} projects={projects} />);
    expect(screen.getByRole("link", { name: /1 app shipped and live/ })).toHaveAttribute("href", "#projects");

    rerender(<Hero summary={summary} projects={[projects[0], { ...projects[0], _id: "x" }]} />);
    expect(screen.getByRole("link", { name: /2 apps shipped and live/ })).toBeInTheDocument();
  });

  it.each([null, undefined, [], [{ _id: "n", name: "No link" }]])("leaves out the proof line for %p", (value) => {
    render(<Hero summary={summary} projects={value} />);
    expect(screen.queryByRole("link", { name: /shipped and live/ })).not.toBeInTheDocument();
  });

  it("shows the availability badge only when the backend says available", () => {
    const { rerender } = render(<Hero summary={summary} freelance="Available" />);
    expect(screen.getByText(availabilityLabel)).toBeInTheDocument();

    for (const value of [undefined, null, "Busy"]) {
      rerender(<Hero summary={summary} freelance={value} />);
      expect(screen.queryByText(availabilityLabel)).not.toBeInTheDocument();
    }
  });
});
