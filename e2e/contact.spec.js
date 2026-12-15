const { test, expect } = require("@playwright/test");

const ERROR = /Couldn.t send your message/;

async function fillForm(page) {
  const form = page.locator("#contact form");
  await form.getByLabel("Name").fill("Playwright");
  await form.getByLabel("Email").fill("e2e@example.com");
  await form.getByLabel("Message").fill("Automated test message");
  return form;
}

test("shows the thank-you message when sending succeeds", async ({ page }) => {
  let body;
  await page.route("**/api/contact", async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ json: { success: true } });
  });
  await page.goto("/");

  const form = await fillForm(page);
  await form.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByText(/Thanks! Your message was sent/)).toBeVisible();
  expect(body).toEqual({ name: "Playwright", email: "e2e@example.com", message: "Automated test message", website: "" });
});

test("shows an error when sending fails", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.fulfill({ json: { success: false } }));
  await page.goto("/");

  const form = await fillForm(page);
  await form.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByText(ERROR)).toBeVisible();
});

test("an empty submission shows inline errors, focuses the first field and sends nothing", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/contact", (route) => {
    requests += 1;
    return route.fulfill({ json: { success: true } });
  });
  await page.goto("/");

  const form = page.locator("#contact form");
  await form.getByRole("button", { name: "Send message" }).click();

  await expect(form.getByText("Please enter your name.")).toBeVisible();
  await expect(form.getByLabel("Name")).toBeFocused();
  await expect(form.getByLabel("Name")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText(/Thanks!|Couldn.t send/)).toHaveCount(0);
  expect(requests).toBe(0);
});
