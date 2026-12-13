import { render, screen } from "@testing-library/react";
import Contact from "@/components/sections/Contact";
import { cvLabel, cvPath } from "@/lib/site";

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
    expect(screen.queryByRole("link", { name: /@/ })).not.toBeInTheDocument();
  });

  it("offers the CV download", () => {
    render(<Contact />);
    const link = screen.getByRole("link", { name: cvLabel });
    expect(link).toHaveAttribute("href", cvPath);
    expect(link).toHaveAttribute("download");
  });

  it.each(["Available", " available "])("says freelance work is welcome when freelance is %p", (freelance) => {
    render(<Contact freelance={freelance} />);
    expect(screen.getByText("Available for freelance projects")).toBeInTheDocument();
  });

  it.each([undefined, null, "Not available", "Busy"])("makes no availability claim for %p", (freelance) => {
    render(<Contact freelance={freelance} />);
    expect(screen.queryByText(/Available for freelance/)).not.toBeInTheDocument();
  });

  it("renders the contact form inside the #contact section", () => {
    const { container } = render(<Contact />);
    expect(container.querySelector("section#contact form")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();
  });
});
