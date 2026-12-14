import { readFile } from "node:fs/promises";
import { BrandMark, letterColor, markOptions, tileColor } from "@/lib/brandMark";

jest.mock("node:fs/promises", () => ({ readFile: jest.fn() }));

describe("BrandMark", () => {
  it("is a light J on the accent tile with 24% corners", () => {
    const { props } = BrandMark({ px: 100 });

    expect(props.children).toBe("J");
    expect(props.style).toMatchObject({
      background: tileColor,
      color: letterColor,
      borderRadius: 24,
      fontSize: 64,
      fontFamily: "Space Grotesk",
      fontWeight: 700,
    });
    expect(tileColor).toBe("#0f766e");
  });

  it("has square corners when not rounded", () => {
    expect(BrandMark({ px: 180, rounded: false }).props.style.borderRadius).toBe(0);
  });
});

describe("markOptions", () => {
  it("sizes the image and embeds the Space Grotesk 700 font", async () => {
    const font = Buffer.from("woff-bytes");
    readFile.mockResolvedValue(font);

    await expect(markOptions(48)).resolves.toEqual({
      width: 48,
      height: 48,
      fonts: [{ name: "Space Grotesk", data: font, weight: 700, style: "normal" }],
    });
  });
});
