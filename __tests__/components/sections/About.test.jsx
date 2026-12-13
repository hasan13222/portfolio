import { render, screen, within } from "@testing-library/react";
import About from "@/components/sections/About";
import { education, experience, personal } from "@tests/fixtures";

const term = (label) => screen.queryByText(label, { selector: "dt" });

describe("About", () => {
  it("shows a single load error when every prop is null", () => {
    render(<About personal={null} education={null} experience={null} />);
    expect(screen.getAllByText(/Couldn.t load/)).toHaveLength(1);
    expect(screen.getByText(/Couldn.t load this section/)).toBeInTheDocument();
  });

  it("titles the section 'Experience and background' with no label above it", () => {
    const { container } = render(<About personal={personal} education={[]} experience={[]} />);
    expect(screen.getByRole("heading", { level: 2, name: "Experience and background" })).toBeInTheDocument();
    expect(container.querySelector("section > p")).not.toBeInTheDocument();
  });

  it("shows the bio but not the repeated role title", () => {
    render(<About personal={personal} education={[]} experience={[]} />);
    expect(screen.getByText(personal.description)).toBeInTheDocument();
    expect(screen.queryByText(personal.title)).not.toBeInTheDocument();
  });

  it("shows only location (city), email and freelance availability", () => {
    render(<About personal={{ ...personal, address: "East Ilisha, Bhola Sadar, Bhola.", phone: "0123" }} education={[]} experience={[]} />);
    expect(term("Location").nextElementSibling).toHaveTextContent(/^Bhola$/);
    expect(screen.getByRole("link", { name: personal.email })).toHaveAttribute("href", `mailto:${personal.email}`);
    expect(term("Freelance").nextElementSibling).toHaveTextContent("Available");
    for (const hidden of ["Phone", "Address", "Age", "Nationality", "Interest", "Study", "Degree"]) {
      expect(term(hidden)).not.toBeInTheDocument();
    }
    expect(screen.queryByText(/East Ilisha/)).not.toBeInTheDocument();
    expect(screen.queryByText("0123")).not.toBeInTheDocument();
  });

  it("leaves out empty facts, and the list when there are none", () => {
    const { container } = render(
      <About personal={{ description: "Bio", email: "", freelance: null }} education={[]} experience={[]} />
    );
    expect(container.querySelector("dl")).not.toBeInTheDocument();
  });

  it("renders timeline entries with date ranges, using 'Present' for no end date", () => {
    render(<About personal={null} education={education} experience={experience} />);
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("Frontend Developer")).toBeInTheDocument();
    expect(screen.getByText("Mar 2022 – Present")).toBeInTheDocument();
    expect(screen.getByText("Example University")).toBeInTheDocument();
    expect(screen.getByText("Jan 2014 – Dec 2018")).toBeInTheDocument();
  });

  it("sorts the timeline newest first and reads the backend's ['Now'] as Present", () => {
    const jobs = [
      { _id: "old", company: "Old Co", designation: "Dev", start_date: "2020-08-07", end_date: ["04-25-2021"] },
      { _id: "now", company: "Now Co", designation: "Dev", start_date: "2024-05-01", end_date: ["Now"] },
      { _id: "mid", company: "Mid Co", designation: "Dev", start_date: "2023-12-01", end_date: ["04-25-2024"] },
    ];
    render(<About personal={null} education={[]} experience={jobs} />);
    const heading = screen.getByRole("heading", { level: 3, name: "Experience" });
    const companies = within(heading.parentElement)
      .getAllByRole("listitem")
      .map((li) => li.querySelector("p.font-medium").textContent);
    expect(companies).toEqual(["Now Co", "Mid Co", "Old Co"]);
    expect(screen.getByText("May 2024 – Present")).toBeInTheDocument();
    expect(screen.getByText("Aug 2020 – Apr 2021")).toBeInTheDocument();
  });

  it("shows a load error for a timeline that failed to load", () => {
    render(<About personal={personal} education={null} experience={experience} />);
    const heading = screen.getByRole("heading", { level: 3, name: "Education" });
    expect(within(heading.parentElement).getByText(/Couldn.t load education/)).toBeInTheDocument();
  });

  it("renders nothing for an empty timeline", () => {
    render(<About personal={personal} education={[]} experience={experience} />);
    expect(screen.queryByRole("heading", { level: 3, name: "Education" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Experience" })).toBeInTheDocument();
  });
});
