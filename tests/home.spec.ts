import { expect, test, type Page } from "@playwright/test";

const entry = "/" + process.env.OWNER_ENTRY;

async function goToStudio(page: Page) {
  try {
    await page.goto(entry);
  } catch {
    throw new Error("Studio navigation failed.");
  }
}

test("owner draft is isolated until it is published", async ({ browser, page }) => {
  const visitor = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await visitor.goto("/");
  await expect(visitor.getByRole("heading", { name: "Muhammad Ali" })).toBeVisible();
  await expect(visitor.getByRole("link", { name: "View CV" })).toHaveCount(0);
  expect((await visitor.request.get("/admin")).status()).toBe(404);

  await goToStudio(page);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.getByLabel("Display name")).toHaveCount(0);
  await page.getByLabel("Username").fill(process.env.OWNER_USERNAME!);
  await page.getByLabel("Password").fill("invalid-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator(".notice[role=alert]")).toHaveText("Check your username and password.");
  await page.getByLabel("Username").fill(process.env.OWNER_USERNAME!);
  await page.getByLabel("Password").fill(process.env.LOCAL_OWNER_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Draft preview" })).toBeVisible();

  const stale = await page.context().newPage();
  await goToStudio(stale);
  const nextIntro = "A private homepage revision for the local verification.";
  const preview = page.getByRole("region", { name: "Draft preview" });
  await page.getByRole("textbox", { name: "Introduction" }).fill(nextIntro);
  await expect(preview.getByText(nextIntro)).toBeVisible();
  await preview.getByRole("button", { name: "Mobile" }).click();
  expect((await preview.locator(".preview-frame").boundingBox())?.width).toBeLessThanOrEqual(390);
  await preview.getByRole("button", { name: "Desktop" }).click();
  expect((await preview.locator(".preview-frame").boundingBox())?.width).toBeGreaterThan(390);

  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByRole("status")).toHaveText("Draft saved.");
  await stale.getByRole("button", { name: "Save draft" }).click();
  await expect(stale.locator(".notice[role=alert]")).toContainText("updated in another tab");
  await stale.close();
  await goToStudio(page);
  await expect(page.getByRole("textbox", { name: "Introduction" })).toHaveValue(nextIntro);
  await visitor.reload();
  await expect(visitor.getByText(nextIntro)).toHaveCount(0);

  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status")).toHaveText("Published successfully.");
  await expect(page.getByRole("link", { name: "View live" })).toHaveAttribute("href", "/");
  await visitor.reload();
  await expect(visitor.getByText(nextIntro)).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Introduction" })).toHaveCount(0);
  await visitor.close();
});
