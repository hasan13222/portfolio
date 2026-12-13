import { render, screen } from "@testing-library/react";
import Tooltip from "@/components/Tooltip";

describe("Tooltip", () => {
  it("sits below its control by default and above when asked", () => {
    const { rerender } = render(<Tooltip label="GitHub" />);
    expect(screen.getByText("GitHub")).toHaveClass("top-full");
    rerender(<Tooltip label="GitHub" above />);
    expect(screen.getByText("GitHub")).toHaveClass("bottom-full");
  });
});
