import { readFile } from "node:fs/promises";
import Icon, { contentType, size } from "@/app/icon";
import { BrandMark } from "@/lib/brandMark";

jest.mock("node:fs/promises", () => ({ readFile: jest.fn() }));
// next/jest rewrites `import { ImageResponse } from "next/server"` to this module.
jest.mock("next/dist/server/web/spec-extension/image-response", () => ({
  ImageResponse: jest.fn(function ImageResponse(element, options) {
    this.element = element;
    this.options = options;
  }),
}));

describe("icon", () => {
  const font = Buffer.from("woff-bytes");
  beforeEach(() => readFile.mockResolvedValue(font));

  it("is a 32 px PNG", () => {
    expect(size).toEqual({ width: 32, height: 32 });
    expect(contentType).toBe("image/png");
  });

  it("draws the rounded mark at that size, in the local Space Grotesk font", async () => {
    const response = await Icon();

    expect(readFile).toHaveBeenCalledWith(expect.stringMatching(/src[\\/]app[\\/]_fonts[\\/]space-grotesk-latin-700\.woff$/));
    expect(response.options).toEqual({
      width: 32,
      height: 32,
      fonts: [{ name: "Space Grotesk", data: font, weight: 700, style: "normal" }],
    });
    expect(response.element.type).toBe(BrandMark);
    expect(response.element.props).toEqual({ px: 32 });
  });
});
