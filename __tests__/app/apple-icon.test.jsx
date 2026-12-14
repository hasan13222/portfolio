import { readFile } from "node:fs/promises";
import AppleIcon, { contentType, size } from "@/app/apple-icon";
import { BrandMark } from "@/lib/brandMark";

jest.mock("node:fs/promises", () => ({ readFile: jest.fn() }));
// next/jest rewrites `import { ImageResponse } from "next/server"` to this module.
jest.mock("next/dist/server/web/spec-extension/image-response", () => ({
  ImageResponse: jest.fn(function ImageResponse(element, options) {
    this.element = element;
    this.options = options;
  }),
}));

describe("apple-icon", () => {
  beforeEach(() => readFile.mockResolvedValue(Buffer.from("woff-bytes")));

  it("is a 180 px PNG", () => {
    expect(size).toEqual({ width: 180, height: 180 });
    expect(contentType).toBe("image/png");
  });

  it("draws the mark full-bleed, since iOS rounds the corners itself", async () => {
    const response = await AppleIcon();

    expect(response.options).toMatchObject({ width: 180, height: 180 });
    expect(response.element.type).toBe(BrandMark);
    expect(response.element.props).toEqual({ px: 180, rounded: false });
  });
});
