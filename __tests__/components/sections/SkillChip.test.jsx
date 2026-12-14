import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SkillChip, { MAX_TILT, tiltFor } from "@/components/sections/SkillChip";
import { FILTER_EVENT } from "@/lib/skills";
import { mockMedia } from "@tests/helpers/observers";

const originalMatchMedia = window.matchMedia;
afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

const skill = { _id: "s1", title: "React", label: "React" };
const box = { left: 100, top: 50, width: 200, height: 40 };

function pointer(type, target, { x = 0, y = 0, pointerType = "mouse" } = {}) {
  const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  act(() => target.dispatchEvent(event));
}

describe("tiltFor", () => {
  it("turns the face toward the pointer, up to the maximum at the edges", () => {
    expect(tiltFor(200, 70, box)).toEqual({ rx: 0, ry: 0 });
    expect(tiltFor(300, 50, box)).toEqual({ rx: MAX_TILT, ry: MAX_TILT });
    expect(tiltFor(100, 90, box)).toEqual({ rx: -MAX_TILT, ry: -MAX_TILT });
    expect(tiltFor(150, 70, box)).toEqual({ rx: -MAX_TILT / 2, ry: 0 });
  });

  it("clamps outside the box and stays flat for an empty one", () => {
    expect(tiltFor(900, -100, box)).toEqual({ rx: MAX_TILT, ry: MAX_TILT });
    expect(tiltFor(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual({ rx: 0, ry: 0 });
  });
});

describe("SkillChip", () => {
  it("is a link with the pointer cursor when projects use the skill, and asks the grid to filter", async () => {
    const user = userEvent.setup();
    const onFilter = jest.fn();
    window.addEventListener(FILTER_EVENT, onFilter);
    render(<SkillChip skill={skill} count={2} />);
    const link = screen.getByRole("link", { name: /React.*2 projects built with React/ });
    expect(link).toHaveClass("clay-lift-host", "cursor-pointer");
    const face = link.firstElementChild;
    expect(face).toHaveClass("clay-lift", "clay-lift-linked", "min-h-11");
    expect(face.querySelector(".clay-lift-float-sm")).toHaveTextContent("2");

    await user.click(link);
    expect(onFilter.mock.calls[0][0].detail).toBe("React");
    window.removeEventListener(FILTER_EVENT, onFilter);
  });

  it("is a plain label sunk into the clay, which lifts on hover and takes the hand pointer", () => {
    const { container } = render(<SkillChip skill={skill} count={0} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    const host = container.firstElementChild;
    expect(host).toHaveClass("clay-lift-host");
    expect(host).toHaveClass("cursor-pointer");
    expect(host.firstElementChild).toHaveClass("clay-lift", "clay-lift-plain");
    expect(host.querySelector(".clay-lift-float")).toBeInTheDocument();
  });

  it("tilts toward the mouse and settles flat when it leaves", () => {
    mockMedia(true);
    render(<SkillChip skill={skill} count={1} />);
    const link = screen.getByRole("link");
    const face = link.firstElementChild;
    link.getBoundingClientRect = () => box;

    pointer("pointermove", link, { x: 300, y: 50 });
    expect(face.style.getPropertyValue("--rx")).toBe(`${MAX_TILT}deg`);
    expect(face.style.getPropertyValue("--ry")).toBe(`${MAX_TILT}deg`);

    act(() => link.dispatchEvent(new MouseEvent("pointerout", { bubbles: true })));
    pointer("pointerleave", link);
    expect(face.style.getPropertyValue("--rx")).toBe("");
    expect(face.style.getPropertyValue("--ry")).toBe("");
  });

  it("doesn't tilt for touch or when motion is reduced", () => {
    const media = mockMedia(true);
    const { container } = render(<SkillChip skill={skill} count={0} />);
    const host = container.firstElementChild;
    const face = host.firstElementChild;
    host.getBoundingClientRect = () => box;

    pointer("pointermove", host, { x: 300, y: 50, pointerType: "touch" });
    expect(face.style.getPropertyValue("--rx")).toBe("");

    media.set(false);
    pointer("pointermove", host, { x: 300, y: 50 });
    expect(face.style.getPropertyValue("--rx")).toBe("");
  });
});
