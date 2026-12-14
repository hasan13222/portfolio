import imageLoader from "@/lib/imageLoader";

describe("imageLoader", () => {
  it("sends images through Netlify's Image CDN", () => {
    expect(imageLoader({ src: "https://i.ibb.co.com/a/b.png", width: 640, quality: 80 })).toBe(
      "/.netlify/images?url=https%3A%2F%2Fi.ibb.co.com%2Fa%2Fb.png&w=640&q=80",
    );
  });

  it("uses quality 75 by default", () => {
    expect(imageLoader({ src: "/techs/react.png", width: 64 })).toBe(
      "/.netlify/images?url=%2Ftechs%2Freact.png&w=64&q=75",
    );
  });
});
