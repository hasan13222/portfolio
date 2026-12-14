import { render, screen } from "@testing-library/react";
import Contact from "@/components/sections/Contact";
import { availabilityLabel, cvLabel, cvPath } from "@/lib/site";

describe("Contact", () => {
  it("shows a mailto link when an email is set", () => {
    render(<Contact email="hello@example.com" />);
    expect(screen.getByRole("link", { name: "hello@example.com" })).toHaveAttribute(
      "href",
      "mailto:hello@example.com"
    );
  });

  it("puts a decorative mail icon before the email", () => {
    render(<Contact email="hello@example.com" />);
    const link = screen.getByRole("link", { name: "hello@example.com" });
    const icon = link.firstElementChild;
    expect(icon.tagName.toLowerCase()).toBe("svg");
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it.each([undefined, null, ""])("leaves out the mailto link for %p", (email) => {
    render(<Contact email={email} />);
    expect(screen.queryByRole("link", { name: /@/ })).not.toBeInTheDocument();
  });

  it("offers the CV download", () => {
    render(<Contact />);
    const link = screen.getByRole("link", { name: cvLabel });
    expect(link).toHaveAttribute("href", cvPath);
    expect(link).toHaveAttribute("download");
  });

  it.each(["Available", " available "])("says he is open to work when freelance is %p", (freelance) => {
    render(<Contact freelance={freelance} />);
    expect(screen.getByText(availabilityLabel)).toBeInTheDocument();
  });

  it.each([undefined, null, "Not available", "Busy"])("makes no availability claim for %p", (freelance) => {
    render(<Contact freelance={freelance} />);
    expect(screen.queryByText(availabilityLabel)).not.toBeInTheDocument();
  });

  it("renders the contact form inside the #contact section", () => {
    const { container } = render(<Contact />);
    expect(container.querySelector("section#contact form")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();
  });
});
