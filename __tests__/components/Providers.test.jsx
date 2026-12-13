import { render, screen } from "@testing-library/react";
import { useTheme } from "next-themes";
import Providers from "@/components/Providers";

function ThemeProbe() {
  const { theme, themes } = useTheme();
  return (
    <p>
      theme:{theme} themes:{themes.join(",")}
    </p>
  );
}

describe("Providers", () => {
  it("renders its children inside the theme provider, defaulting to the system theme", () => {
    render(
      <Providers>
        <ThemeProbe />
      </Providers>
    );
    expect(screen.getByText(/theme:system/)).toBeInTheDocument();
    expect(screen.getByText(/themes:light,dark,system/)).toBeInTheDocument();
  });
});
