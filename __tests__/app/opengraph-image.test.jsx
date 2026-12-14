import { readFile } from "node:fs/promises";
import OpengraphImage, { alt, contentType, size } from "@/app/opengraph-image";
import { fullName, rolePhrases } from "@/lib/site";

jest.mock("node:fs/promises", () => ({ readFile: jest.fn() }));
// next/jest rewrites `import { ImageResponse } from "next/server"` to this module.
jest.mock("next/dist/server/web/spec-extension/image-response", () => ({
  ImageResponse: jest.fn(function ImageResponse(element, options) {
    this.element = element;
    this.options = options;
  }),
}));

// Collects the text and <img> srcs of a React element tree.
function walk(node, out = { text: [], imgs: [] }) {
  if (node == null || typeof node === "boolean") return out;
  if (typeof node === "string" || typeof node === "number") {
    out.text.push(String(node));
    return out;
  }
  if (Array.isArray(node)) {
    node.forEach((child) => walk(child, out));
    return out;
  }
  if (node.type === "img") out.imgs.push(node.props.src);
  walk(node.props?.children, out);
  return out;
}

describe("opengraph-image", () => {
  beforeEach(() => readFile.mockResolvedValue(Buffer.from("jpeg-bytes")));

  it("is a 1200×630 PNG, the 1.91:1 ratio link previews expect", () => {
    expect(size).toEqual({ width: 1200, height: 630 });
    expect(contentType).toBe("image/png");
    expect(alt).toBe(`${fullName}, ${rolePhrases[0]}`);
  });

  it("draws the name, the roles and the local portrait", async () => {
    const response = await OpengraphImage();

    expect(readFile).toHaveBeenCalledWith(expect.stringMatching(/public[\\/]images[\\/]jamil\.jpg$/));
    expect(response.options).toEqual(size);
    const { text, imgs } = walk(response.element);
    expect(text).toEqual(expect.arrayContaining([fullName, rolePhrases[0], rolePhrases.slice(1).join(" · ")]));
    expect(imgs).toEqual([`data:image/jpeg;base64,${Buffer.from("jpeg-bytes").toString("base64")}`]);
  });
});
