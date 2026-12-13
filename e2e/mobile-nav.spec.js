const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 375, height: 812 } });

test("the mobile menu opens and closes after a link is clicked", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open menu" });
  await expect(toggle).toBeVisible();
  await expect(page.locator("#mobile-menu")).toHaveCount(0);

  await toggle.click();
  const menu = page.locator("#mobile-menu");
  await expect(menu).toBeVisible();
  await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");

  await menu.getByRole("link", { name: "Contact" }).click();
  await expect(menu).toHaveCount(0);
  await expect(page).toHaveURL(/#contact$/);
});

test("Escape closes the mobile menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.locator("#mobile-menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});
