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
