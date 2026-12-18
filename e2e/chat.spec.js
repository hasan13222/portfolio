const { test, expect } = require("@playwright/test");

// The chat POST is always intercepted, so E2E never calls the real model.
test("asks a question in the chat bubble and shows the answer", async ({ page }) => {
  let body;
  await page.route("**/api/chat", async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ json: { success: true, statusCode: 200, message: "OK", data: { reply: "Jamil built Shop: https://shop.example" } } });
  });
  await page.goto("/");

  await page.getByRole("button", { name: "Ask about Jamil" }).click();
  const chat = page.getByRole("dialog", { name: "Ask about Jamil" });
  await chat.getByLabel("Your question").fill("What has he built?");
  await chat.getByRole("button", { name: "Send question" }).click();

  await expect(chat.getByText("Jamil built Shop:")).toBeVisible();
  await expect(chat.getByRole("link", { name: "https://shop.example" })).toHaveAttribute("href", "https://shop.example");
  expect(body).toEqual({ messages: [{ role: "user", content: "What has he built?" }] });

  await page.keyboard.press("Escape");
  await expect(chat).toBeHidden();
});

test("shows a friendly message when the chat is rate limited", async ({ page }) => {
  await page.route("**/api/chat", (route) => route.fulfill({ status: 429, json: { success: false, message: "Too many questions." } }));
  await page.goto("/");

  await page.getByRole("button", { name: "Ask about Jamil" }).click();
  const chat = page.getByRole("dialog", { name: "Ask about Jamil" });
  await chat.getByRole("button", { name: "What projects has Jamil built?" }).click();

  await expect(chat.getByRole("alert")).toContainText("Too many questions");
});
