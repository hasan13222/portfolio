import { render, screen } from "@testing-library/react";
import Contact from "@/components/sections/Contact";

describe("Contact", () => {
  it("shows a mailto link when an email is set", () => {
    render(<Contact email="hello@example.com" />);
    expect(screen.getByRole("link", { name: "hello@example.com" })).toHaveAttribute(
      "href",
      "mailto:hello@example.com"
    );
  });

  it.each([undefined, null, ""])("leaves out the mailto link for %p", (email) => {
    render(<Contact email={email} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders the contact form inside the #contact section", () => {
    const { container } = render(<Contact />);
    expect(container.querySelector("section#contact form")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();
  });
});
