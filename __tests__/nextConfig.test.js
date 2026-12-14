// next.config.js reads NETLIFY when it loads, so each case loads a fresh copy.
function loadConfig(netlify) {
  const original = process.env.NETLIFY;
  if (netlify === undefined) delete process.env.NETLIFY;
  else process.env.NETLIFY = netlify;
  try {
    let config;
    jest.isolateModules(() => {
      config = require("../next.config.js");
    });
    return config;
  } finally {
    if (original === undefined) delete process.env.NETLIFY;
    else process.env.NETLIFY = original;
  }
}

describe("next.config images", () => {
  it("keeps Next's default loader outside Netlify, so /_next/image serves images", () => {
    // With any custom loader, Next 13 answers /_next/image with a 404 (no images in next dev).
    const { images } = loadConfig(undefined);
    expect(images.loader).toBeUndefined();
    expect(images.loaderFile).toBeUndefined();
  });

  it("uses the Netlify Image CDN loader on Netlify", () => {
    const { images } = loadConfig("true");
    expect(images.loader).toBe("custom");
    expect(images.loaderFile).toBe("./src/lib/imageLoader.js");
  });
});
