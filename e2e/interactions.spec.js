const { test, expect } = require("@playwright/test");

// The clay reacts to the pointer: the light follows it, a click dents the clay, the cursor is
// pressed into the clay, soft waves flow out from the portrait, the job title is typed and deleted, sections rise in as
// they scroll into view and project screenshots pan. Reduced motion turns the movement off.

const running = (page, name) =>
  page.evaluate((n) => document.getAnimations().some((a) => a.animationName === n), name);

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

  test("soft waves flow out from the portrait, and the job title types each role in turn", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-loop] > .ripples .ripple")).toHaveCount(6);
    for (const name of ["ripple-wave", "ripple-glow", "ripple-sheen", "ripples-breathe"]) {
      await expect.poll(() => running(page, name)).toBe(true);
    }
    // The portrait itself never moves: nothing animates the image or its disc.
    const still = await page.locator("[data-hero] img").evaluate((img) =>
      [img, img.parentElement, img.parentElement.parentElement].every(
        (el) => !el.getAnimations().some((a) => a.playState === "running" && a.animationName !== "mould")
      )
    );
    expect(still).toBe(true);
    // The outer ring reaches past the edge on some screens, but the page never scrolls sideways.
    expect(await page.evaluate(() => (window.scrollTo(200, 0), window.scrollX))).toBe(0);
    // Screen readers get every role once; the typing itself is hidden from them.
    await expect(page.locator(".typewriter .sr-only")).toHaveText(
      "Software Engineer, Full Stack Developer, Node.js Developer"
    );
    const text = page.locator(".tw-text");
    await expect(text).toHaveText("Software Engineer");
    await expect(text).toHaveText("Full Stack Developer", { timeout: 8000 });
    await expect(text).toHaveText("Node.js Developer", { timeout: 8000 });
  });

  test("hovering the job title pauses the typewriter", async ({ page }) => {
    await page.goto("/");
    await page.locator(".typewriter").hover();
    await page.waitForTimeout(3500); // past the first hold: it would be deleting by now
    await expect(page.locator(".tw-text")).toHaveText("Software Engineer");
  });

  test("sections rise in as they scroll into view, once each", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/reveal-live/);
    const skills = page.locator("#skills [data-reveal]").first();
    await expect(skills).not.toHaveAttribute("data-revealed");
    await skills.scrollIntoViewIfNeeded();
    await expect(skills).toHaveAttribute("data-revealed", "");
    await expect(page.locator("#skills [data-reveal='chip']").first()).toHaveAttribute("data-revealed", "");
    await expect.poll(() => skills.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");

    const card = page.locator("#projects article").first();
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute("data-revealed", "");
  });

  test("the clay cursor follows the mouse and trails it, giving way to the hand over controls", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/clay-cursor/);
    const layer = page.locator(".clay-cursor-layer");
    await expect(layer).toHaveCount(1);
    await expect(layer.locator(".clay-cursor-trail")).toHaveCount(5);

    await page.mouse.move(400, 600);
    await page.mouse.move(600, 620, { steps: 6 });
    await expect(layer).not.toHaveAttribute("data-hidden");
    await expect
      .poll(() => layer.locator(".clay-cursor-dot").evaluate((el) => el.parentElement.style.transform))
      .toMatch(/^translate3d\(600px, 620px, 0(px)?\)$/);

    const contact = page.getByRole("link", { name: "Contact me" });
    await contact.hover();
    await expect(layer).toHaveAttribute("data-state", "hand");
    await expect(layer).toHaveAttribute("data-hidden", "");
    expect(await contact.evaluate((el) => getComputedStyle(el).cursor)).toBe("pointer");
    // Bare clay hides the native pointer; every skill chip shows the hand.
    expect(await page.locator("h1").evaluate((el) => getComputedStyle(el).cursor)).toBe("none");
    const chip = page.locator("#skills .clay-lift-host").first();
    expect(await chip.evaluate((el) => getComputedStyle(el).cursor)).toBe("pointer");
    expect(await chip.locator("span").first().evaluate((el) => getComputedStyle(el).cursor)).toBe("pointer");
    expect(errors).toEqual([]);
  });

  test("the cursor moves into the project dialog and back out", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("#projects article").first();
    await card.scrollIntoViewIfNeeded();
    await page.mouse.move(200, 200);
    await card.getByRole("button").first().click();
    await expect(page.locator("dialog[open] > .clay-cursor-layer")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.locator("body > .clay-cursor-layer")).toHaveCount(1);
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

  test("nothing follows the pointer and the portrait's waves rest still", async ({ page }) => {
    await page.goto("/");
    await page.mouse.move(640, 400);
    await page.mouse.move(0, 0, { steps: 10 });
    await page.waitForTimeout(500);
    expect(await lx(page)).toBe("0"); // the stylesheet default: nothing set it

    for (const name of ["ripple-wave", "ripple-glow", "ripple-sheen", "ripples-breathe"]) {
      expect(await running(page, name)).toBe(false);
    }
    await expect(page.locator(".ripple").first()).toBeVisible();
    const disc = page.locator(".clay-glow");
    expect(await disc.evaluate((el) => getComputedStyle(el, "::before").opacity)).toBe("0.6");
  });

  test("the title is still, nothing waits to be revealed and the native cursor stays", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(3000);
    await expect(page.locator(".tw-text")).toHaveText("Software Engineer");
    await expect(page.locator(".tw-caret")).toBeHidden();
    await expect(page.locator("html")).not.toHaveClass(/reveal-ready|clay-cursor/);
    await expect(page.locator(".clay-cursor-layer")).toHaveCount(0);
    const card = page.locator("#projects article").first();
    expect(await card.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });
});
