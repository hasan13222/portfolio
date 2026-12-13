import { render, screen, within } from "@testing-library/react";
import About from "@/components/sections/About";
import { education, experience, personal } from "@tests/fixtures";

const term = (label) => screen.queryByText(label, { selector: "dt" });

describe("About", () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date("2025-06-16T12:00:00Z"));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("shows a single load error when every prop is null", () => {
    render(<About personal={null} education={null} experience={null} />);
    expect(screen.getAllByText(/Couldn.t load/)).toHaveLength(1);
    expect(screen.getByText(/Couldn.t load this section/)).toBeInTheDocument();
  });

  it("titles the section with the person's name, or 'About me' without one", () => {
    const { rerender } = render(<About personal={personal} education={[]} experience={[]} />);
    expect(screen.getByRole("heading", { level: 2, name: "About Jamil" })).toBeInTheDocument();

    rerender(<About personal={{ ...personal, name: "" }} education={[]} experience={[]} />);
    expect(screen.getByRole("heading", { level: 2, name: "About me" })).toBeInTheDocument();
  });

  it("lists filled-in details and leaves out empty, null and undefined ones", () => {
    render(<About personal={personal} education={[]} experience={[]} />);
    expect(term("Nationality")).toBeInTheDocument();
    expect(screen.getByText(personal.email)).toBeInTheDocument();
    expect(term("Phone")).not.toBeInTheDocument();
    expect(term("Study")).not.toBeInTheDocument();
    expect(term("Degree")).not.toBeInTheDocument();
  });

  it("computes the age from the birth date", () => {
    render(<About personal={personal} education={[]} experience={[]} />);
    expect(term("Age").nextElementSibling).toHaveTextContent("30");
  });

  it("leaves out the age when there is no birth date", () => {
    render(<About personal={{ ...personal, birthDate: null }} education={[]} experience={[]} />);
    expect(term("Age")).not.toBeInTheDocument();
  });

  it("renders timeline entries with date ranges, using 'Present' for no end date", () => {
    render(<About personal={null} education={education} experience={experience} />);
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("Frontend Developer")).toBeInTheDocument();
    expect(screen.getByText("Mar 2022 – Present")).toBeInTheDocument();
    expect(screen.getByText("Example University")).toBeInTheDocument();
    expect(screen.getByText("Jan 2014 – Dec 2018")).toBeInTheDocument();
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
