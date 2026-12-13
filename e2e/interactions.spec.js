const { test, expect } = require("@playwright/test");

// The clay reacts to the pointer: the light follows it, a click dents the clay, the portrait's
// light breathes and project screenshots pan. Reduced motion turns the movement off.

const lx = (page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--lx").trim());

test.describe("with motion", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("the light follows the pointer and returns when it leaves the window", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await page.mouse.move(640, 400);
    await page.mouse.move(0, 0, { steps: 10 });
    await expect.poll(() => lx(page)).toBe("-1");

    await page.mouse.move(640, 400, { steps: 10 });
    await page.evaluate(() =>
      document.dispatchEvent(new MouseEvent("pointerout", { bubbles: true, relatedTarget: null }))
    );
    await expect.poll(() => lx(page)).toBe("0");
    expect(errors).toEqual([]);
  });

  test("a click on bare clay leaves a dimple that fills back in", async ({ page }) => {
    await page.goto("/");
    const about = page.locator("#about");
    await about.scrollIntoViewIfNeeded();
    const box = await about.boundingBox();
    // A point in the section's margin above its heading: page clay with no ink nearby.
    await page.mouse.click(box.x + box.width - 20, box.y + 4);
    await expect(page.locator(".clay-dimple")).toHaveCount(1);
    await expect(page.locator(".clay-dimple")).toHaveCount(0, { timeout: 3000 });
  });

  test("a click on text leaves no dimple", async ({ page }) => {
    await page.goto("/");
    const heading = page.locator("h1");
    const box = await heading.boundingBox();
    await page.mouse.click(box.x + 20, box.y + box.height / 2);
    await expect(page.locator(".clay-dimple")).toHaveCount(0);
  });

  test("the portrait's light breathes", async ({ page }) => {
    await page.goto("/");
    const glow = page.locator("[data-glow]");
    await expect(glow).toHaveClass(/clay-glow/);
    await expect
      .poll(() => page.evaluate(() => document.getAnimations().some((a) => a.animationName === "clay-breathe")))
      .toBe(true);
  });

  test("a project screenshot pans under the mouse and returns on leave", async ({ page }) => {
    await page.goto("/");
    const well = page.locator("#projects article .aspect-\\[16\\/10\\]").first();
    await well.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const box = await well.boundingBox();
    const img = well.locator("img").first();
    const position = () => img.evaluate((el) => el.parentElement.style.getPropertyValue("--px"));

    await page.mouse.move(box.x + box.width * 0.1, box.y + box.height * 0.5);
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.5, { steps: 10 });
    await expect.poll(async () => parseFloat(await position())).toBeGreaterThan(80);

    await page.mouse.move(box.x + box.width + 80, box.y + box.height * 0.5, { steps: 5 });
    await expect.poll(position).toBe("");
  });
});

test.describe("with reduced motion", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });

  test("nothing follows the pointer and the portrait rests lit", async ({ page }) => {
    await page.goto("/");
    await page.mouse.move(640, 400);
    await page.mouse.move(0, 0, { steps: 10 });
    await page.waitForTimeout(500);
    expect(await lx(page)).toBe("0"); // the stylesheet default: nothing set it

    const breathing = await page.evaluate(() =>
      document.getAnimations().some((a) => a.animationName === "clay-breathe")
    );
    expect(breathing).toBe(false);
    const opacity = await page
      .locator("[data-glow]")
      .evaluate((el) => getComputedStyle(el, "::before").opacity);
    expect(opacity).toBe("0.35");
  });
});
