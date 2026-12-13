import { render, screen } from "@testing-library/react";
import SkipLink from "@/components/SkipLink";

describe("SkipLink", () => {
  it("jumps to the projects and is hidden until focused", () => {
    render(<SkipLink />);
    const link = screen.getByRole("link", { name: "Skip to projects" });
    expect(link).toHaveAttribute("href", "#projects");
    expect(link).toHaveClass("sr-only", "focus:not-sr-only");
  });
});
