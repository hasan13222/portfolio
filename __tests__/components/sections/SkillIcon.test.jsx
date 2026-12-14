import { fireEvent, render, screen } from "@testing-library/react";
import SkillIcon from "@/components/sections/SkillIcon";

// next/image may rewrite src to the /_next/image loader URL, so compare the decoded value.
const decodedSrc = (img) => decodeURIComponent(img.getAttribute("src"));

const renderIcon = (title) => {
  const { container } = render(<SkillIcon title={title} />);
  return container;
};

describe("SkillIcon", () => {
  it("renders the local tech icon for the skill", () => {
    const container = renderIcon("React");
    const img = container.querySelector("img");
    expect(decodedSrc(img)).toContain("/techs/react.png");
  });

  it.each([
    ["Next.js", "/techs/nextjs.png"],
    ["Docker & Nginx", "/techs/docker.png"],
  ])("finds the icon file for %p", (title, src) => {
    const img = renderIcon(title).querySelector("img");
    expect(decodedSrc(img)).toContain(src);
  });

  it.each([
    ["Node.js", "NJ"],
    ["HTML & CSS", "HC"],
    ["Tailwind", "T"],
  ])("falls back to initials for %p when the icon fails to load", (title, initials) => {
    const container = renderIcon(title);
    fireEvent.error(container.querySelector("img"));
    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(screen.getByText(initials)).toBeInTheDocument();
  });

  it.each(["", "&", null, undefined])("shows '?' straight away for a title of %p", (title) => {
    const container = renderIcon(title);
    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(screen.getByText("?")).toBeInTheDocument();
  });
});
