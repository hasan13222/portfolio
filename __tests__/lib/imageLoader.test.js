import imageLoader from "@/lib/imageLoader";

describe("imageLoader", () => {
  const original = process.env.NEXT_PUBLIC_IMAGE_CDN;
  afterEach(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_IMAGE_CDN;
    else process.env.NEXT_PUBLIC_IMAGE_CDN = original;
  });

  it("uses Next's own optimizer outside Netlify", () => {
    delete process.env.NEXT_PUBLIC_IMAGE_CDN;
    expect(imageLoader({ src: "https://i.ibb.co.com/a/b.png", width: 640, quality: 80 })).toBe(
      "/_next/image?url=https%3A%2F%2Fi.ibb.co.com%2Fa%2Fb.png&w=640&q=80",
    );
  });

  it("uses Netlify's Image CDN on Netlify, with quality 75 by default", () => {
    process.env.NEXT_PUBLIC_IMAGE_CDN = "netlify";
    expect(imageLoader({ src: "/techs/react.png", width: 64 })).toBe(
      "/.netlify/images?url=%2Ftechs%2Freact.png&w=64&q=75",
    );
  });
});
