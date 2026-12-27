import { expect, test } from "@playwright/test";

const entry = "/" + process.env.OWNER_ENTRY;
const cover = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nVwAAAAASUVORK5CYII=", "base64");

test("project grouping, draft cover access and public order are independent", async ({ page, browser }) => {
  const visitor = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try { await page.goto(entry); } catch { throw new Error("Studio navigation failed."); }
  await page.getByLabel("Username").fill(process.env.OWNER_USERNAME!);
  await page.getByLabel("Password").fill(process.env.LOCAL_OWNER_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "Projects", exact: true }).click();

  const rows = page.locator(".entry-toggle");
  await expect(rows).toHaveText([/Dig Once/, /ASCII Video Player/]);
  await page.getByRole("button", { name: "Group by category" }).click();
  await expect(page.locator(".category-group").filter({ hasText: "Websites & Apps" })).toContainText("Dig Once");
  await expect(page.locator(".category-group").filter({ hasText: "Tools & Extensions" })).toContainText("ASCII Video Player");
  await page.getByRole("button", { name: "Public order" }).click();
  await expect(rows).toHaveText([/Dig Once/, /ASCII Video Player/]);

  for (const title of ["Dig Once", "ASCII Video Player"]) {
    await page.getByRole("button", { name: title + " Draft only" }).click();
    await page.getByLabel("Project cover").setInputFiles({ name: "test.png", mimeType: "image/png", buffer: cover });
    await expect(page.getByText("File uploaded.", { exact: false })).toBeVisible();
    const privateSrc = await page.locator(".file-selection img").getAttribute("src");
    expect(privateSrc).toBeTruthy();
    const publicSrc = privateSrc!.replace("/api/owner/assets/", "/media/");
    expect((await visitor.request.get(privateSrc!)).status()).toBe(404);
    expect((await visitor.request.get(publicSrc)).status()).toBe(404);
    await page.getByLabel("Cover alt text").fill(title + " test cover");
    await page.getByLabel("Include when published").check();
  }
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  expect((await visitor.request.get("/projects")).status()).toBe(404);

  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByText("Published successfully.")).toBeVisible();
  await visitor.goto("/projects");
  await expect(visitor.locator(".project-card h3")).toHaveText(["Dig Once", "ASCII Video Player"]);
  const originalLink = await visitor.getByRole("link", { name: /Dig Once/ }).getAttribute("href");
  await visitor.getByRole("link", { name: /Dig Once/ }).tap();
  await expect(visitor.getByRole("heading", { name: "My contribution" })).toBeVisible();
  await expect(visitor.getByRole("link", { name: "All projects" })).toBeVisible();
  await expect(visitor.getByRole("img", { name: "Dig Once test cover" })).toBeVisible();
  const publicSrc = await visitor.getByRole("img", { name: "Dig Once test cover" }).getAttribute("src");
  expect((await visitor.request.get(publicSrc!)).status()).toBe(200);
  await expect(visitor.locator("html")).not.toContainText("Websites & Apps");

  await page.getByRole("button", { name: "Move ASCII Video Player up" }).click();
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await page.getByText("Homepage sections and featured work").click();
  await page.getByRole("checkbox", { name: "Dig Once" }).check();
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByText("Published successfully.")).toBeVisible();
  await visitor.goto("/");
  await expect(visitor.locator(".project-card h3")).toHaveText(["Dig Once"]);
  const menu = visitor.locator("summary[aria-label=Menu]");
  await menu.focus();
  await visitor.keyboard.press("Enter");
  await expect(visitor.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await menu.tap();
  await expect(visitor.getByRole("navigation", { name: "Mobile navigation" })).not.toBeVisible();
  await visitor.getByRole("link", { name: "All projects" }).tap();
  await expect(visitor.locator(".project-card h3")).toHaveText(["ASCII Video Player", "Dig Once"]);
  await expect(visitor.getByRole("link", { name: /Dig Once/ })).toHaveAttribute("href", originalLink!);
  const html = await visitor.content();
  expect(html.includes("Tools & Extensions")).toBe(false);
  expect(html.includes('"listed"')).toBe(false);
  await visitor.close();
});
