const { test, expect } = require("@playwright/test");

for (const section of ["about", "skills", "projects", "contact"]) {
  test(`/${section} redirects to /#${section}`, async ({ page }) => {
    await page.goto(`/${section}`);
    await expect(page).toHaveURL(new RegExp(`^http://localhost:3000/#${section}$`));
  });
}

test("/services redirects to /", async ({ page }) => {
  await page.goto("/services");
  await expect(page).toHaveURL(/^http:\/\/localhost:3000\/$/);
});
