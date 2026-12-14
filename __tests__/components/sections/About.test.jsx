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

  it("titles the section 'About' with no label above it", () => {
    const { container } = render(<About personal={personal} education={[]} experience={[]} />);
    expect(screen.getByRole("heading", { level: 2, name: "About" })).toBeInTheDocument();
    expect(container.querySelector("section > p")).not.toBeInTheDocument();
  });

  it("shows the bio but not the repeated role title", () => {
    render(<About personal={personal} education={[]} experience={[]} />);
    expect(screen.getByText(personal.description)).toBeInTheDocument();
    expect(screen.queryByText(personal.title)).not.toBeInTheDocument();
  });

  it("shows only location (city and country) and timezone", () => {
    render(<About personal={{ ...personal, address: "East Ilisha, Bhola Sadar, Bhola.", phone: "0123" }} education={[]} experience={[]} />);
    expect(term("Location").nextElementSibling).toHaveTextContent(/^Bhola, Bangladesh$/);
    expect(term("Timezone").nextElementSibling).toHaveTextContent("GMT+6");
    // Email and availability live in the hero and Contact, not repeated here.
    expect(screen.queryByRole("link", { name: personal.email })).not.toBeInTheDocument();
    for (const hidden of ["Email", "Freelance", "Phone", "Address", "Age", "Nationality", "Interest", "Study", "Degree"]) {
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
      .map((li) => li.querySelectorAll("p")[2].textContent); // [dates, role, company]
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

  it("sets the bio's first sentence as a lead, followed by the rest", () => {
    render(<About personal={{ ...personal, description: "I build complete apps. Auth, payments and dashboards." }} education={[]} experience={[]} />);
    expect(screen.getByText("I build complete apps.")).toHaveClass("text-ink");
    expect(screen.getByText("Auth, payments and dashboards.")).toHaveClass("text-muted");
  });

  it("leaves out location and timezone when there is no address", () => {
    render(<About personal={{ ...personal, address: "" }} education={[]} experience={[]} />);
    expect(term("Location")).not.toBeInTheDocument();
    expect(term("Timezone")).not.toBeInTheDocument();
  });

  it("leads each job with the role, then the company; education leads with the institution", () => {
    render(<About personal={null} education={education} experience={experience} />);
    const job = within(screen.getByRole("heading", { level: 3, name: "Experience" }).parentElement).getByRole("listitem");
    expect([...job.querySelectorAll("p")].map((p) => p.textContent).slice(1)).toEqual([
      experience[0].designation,
      experience[0].company,
    ]);
    const school = within(screen.getByRole("heading", { level: 3, name: "Education" }).parentElement).getByRole("listitem");
    expect(school.querySelectorAll("p")[1]).toHaveTextContent(education[0].institution);
  });

  it("rises each card in as it scrolls into view, the timeline tiles following", () => {
    render(<About personal={personal} education={education} experience={experience} />);
    const bio = screen.getByText(/./, { selector: "p.text-lg" }).closest("[data-reveal]");
    expect(bio).toHaveAttribute("data-reveal", "");

    const experienceCard = screen.getByRole("heading", { name: "Experience" }).parentElement;
    const educationCard = screen.getByRole("heading", { name: "Education" }).parentElement;
    expect(experienceCard).toHaveAttribute("data-reveal", "");
    expect(experienceCard.style.getPropertyValue("--reveal-i")).toBe("0");
    expect(educationCard.style.getPropertyValue("--reveal-i")).toBe("1");

    const tiles = within(experienceCard).getAllByRole("listitem");
    tiles.forEach((tile, i) => {
      expect(tile).toHaveAttribute("data-reveal", "item");
      expect(tile.style.getPropertyValue("--reveal-i")).toBe(String(i));
    });
  });
});
