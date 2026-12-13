const { test, expect } = require("@playwright/test");

test("loads the page with a heading and every section", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  for (const id of ["about", "skills", "projects", "contact"]) {
    await expect(page.locator(`section#${id}`)).toBeAttached();
  }
});

test("nav links jump to their section", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator("section#projects")).toBeInViewport();
});
