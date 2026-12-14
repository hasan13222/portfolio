const { test, expect } = require("@playwright/test");

test("project details open in a dialog that Esc closes", async ({ page }) => {
  await page.goto("/");
  // Each card's open button is named "All N features of <project>" or "Details of <project>".
  const details = page.locator("#projects article").getByRole("button", { name: / of / });
  test.skip((await details.count()) === 0, "The backend returned no projects");

  await details.first().click();
  const dialog = page.locator("#projects dialog[open]");
  await expect(dialog).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("hidden");

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("");
});

test.describe("the card stack", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  // Each card's sticky slot, its top and the scale of the card inside.
  const slots = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll("[data-stack-item]")].map((el) => ({
        top: Math.round(el.getBoundingClientRect().top),
        transform: el.firstElementChild.style.transform,
      }))
    );
  // Scrolls so card i's place in the list sits `offset` px below the viewport top.
  const scrollToCard = (page, i, offset) =>
    page.evaluate(
      ([i, offset]) => {
        const root = document.querySelector("[data-stack]");
        const step = parseFloat(root.style.getPropertyValue("--stack-h")) + parseFloat(getComputedStyle(root).rowGap);
        window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY + i * step - offset);
      },
      [i, offset]
    );

  test("each card slides over the last, which stays pinned a step higher, smaller; scrolling back undoes it", async ({ page }) => {
    await page.goto("/");
    const stack = page.locator("[data-stack]");
    test.skip((await page.locator("[data-stack-item]").count()) < 3, "The backend returned fewer than three projects");
    await expect(stack).toHaveAttribute("data-stack", "on");
    const top = await stack.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue("--stack-top")));
    const gap = await stack.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue("--stack-gap")));

    await scrollToCard(page, 2, top + 2 * gap); // card 2 has just pinned over cards 0 and 1
    await expect.poll(async () => (await slots(page))[0].transform).toBe("scale(0.94)");
    const pinned = await slots(page);
    expect(pinned.slice(0, 3).map((s) => s.top)).toEqual([top, top + gap, top + 2 * gap]);
    expect(pinned[1].transform).toBe("scale(0.97)");
    expect(pinned[2].transform).toBe("");

    await scrollToCard(page, 0, top); // back to the start: nothing covered
    await expect.poll(async () => (await slots(page)).map((s) => s.transform).join("")).toBe("");
  });

  test("tabbing into a covered card brings it back on top", async ({ page }) => {
    await page.goto("/");
    test.skip((await page.locator("[data-stack-item]").count()) < 3, "The backend returned fewer than three projects");
    await expect(page.locator("[data-stack]")).toHaveAttribute("data-stack", "on");
    await scrollToCard(page, 2, 120);
    await expect.poll(async () => (await slots(page))[0].transform).not.toBe("");

    await page.locator("[data-stack-item]").first().getByRole("button", { name: / of / }).focus();
    // Card 0 is on top again: nothing covers it, so it is full size.
    await expect.poll(async () => (await slots(page))[0].transform).toBe("");
  });

  test.describe("in a window too short for the whole stack", () => {
    test.use({ viewport: { width: 1440, height: 320 } });

    test("the stack pins higher, so each pinned card keeps its buttons in view", async ({ page }) => {
      await page.goto("/");
      test.skip((await page.locator("[data-stack-item]").count()) < 2, "The backend returned fewer than two projects");
      const stack = page.locator("[data-stack]");
      await expect(stack).toHaveAttribute("data-stack", "on");
      const shifted = await stack.evaluate((el) => parseFloat(el.style.getPropertyValue("--stack-top")));
      expect(shifted).toBeLessThan(0);

      // Scroll until the first card has pinned and the second hasn't reached it yet.
      await page.evaluate((pin) => {
        const root = document.querySelector("[data-stack]");
        window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY - pin + 30); // 30px past its pin
      }, shifted);
      const first = page.locator("[data-stack-item]").first();
      await expect.poll(() => first.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(Math.round(shifted));
      await expect(first.getByRole("button", { name: / of / })).toBeInViewport();
    });
  });

  test.describe("with reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("the cards are a plain list", async ({ page }) => {
      await page.goto("/");
      test.skip((await page.locator("[data-stack-item]").count()) < 2, "The backend returned fewer than two projects");
      await expect(page.locator("[data-stack]")).toHaveAttribute("data-stack", "off");
      await expect(page.locator("[data-stack-item]").first()).toHaveCSS("position", "static");
    });
  });
});
