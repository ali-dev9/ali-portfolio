import { expect, test } from "@playwright/test";

test("Social publishes once and the contact form handles provider outcomes", async ({ page, browser, request }) => {
  const visitor = await browser.newPage({ viewport: { width: 390, height: 850 }, isMobile: true, hasTouch: true });
  try { await page.goto("/" + process.env.OWNER_ENTRY); } catch { throw new Error("Studio navigation failed."); }
  await page.getByLabel("Username").fill(process.env.OWNER_USERNAME!);
  await page.getByLabel("Password").fill(process.env.LOCAL_OWNER_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "Contact", exact: true }).click();
  await page.getByLabel("WhatsApp international number").fill("+1 (202) 555-0100");
  await page.getByLabel("Public email address").fill("portfolio@example.test");
  await page.getByLabel("LinkedIn profile URL").fill("https://www.linkedin.com/in/portfolio-example-test/");
  const publish = async () => {
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(page.getByText("Published successfully.")).toBeVisible();
  };
  await publish();

  await visitor.goto("/about");
  const contact = visitor.getByRole("complementary", { name: "Social destinations" });
  const footer = visitor.getByRole("contentinfo");
  for (const block of [contact, footer]) {
    const anchors = block.getByRole("link");
    await expect(anchors).toHaveCount(3);
    await expect(anchors.nth(0)).toHaveAccessibleName("WhatsApp");
    await expect(anchors.nth(0)).toHaveAttribute("href", "https://wa.me/12025550100");
    await expect(anchors.nth(1)).toHaveAttribute("href", "mailto:portfolio@example.test");
    await expect(anchors.nth(2)).toHaveAttribute("href", "https://www.linkedin.com/in/portfolio-example-test/");
    const box = await anchors.nth(0).boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    await anchors.nth(0).focus();
    await expect(anchors.nth(0)).toBeFocused();
    await visitor.keyboard.press("Tab");
    await expect(anchors.nth(1)).toBeFocused();
  }

  await page.getByLabel("Public email address").fill("updated@example.test");
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  await visitor.reload();
  await expect(contact.getByRole("link", { name: "Email", exact: true })).toHaveAttribute("href", "mailto:portfolio@example.test");
  await publish();
  await visitor.reload();
  for (const block of [contact, footer]) {
    await expect(block.getByRole("link", { name: "Email", exact: true })).toHaveAttribute("href", "mailto:updated@example.test");
  }
  await visitor.goto("/");
  await expect(visitor.getByRole("contentinfo").getByRole("link", { name: "Email", exact: true })).toHaveAttribute("href", "mailto:updated@example.test");
  await visitor.goto("/about");

  await visitor.getByLabel("Name", { exact: true }).fill("Local verifier");
  await visitor.getByRole("textbox", { name: "Email", exact: true }).fill("sender@example.test");
  await visitor.getByLabel("Message").fill("Reject this message with the provider fixture.");
  await visitor.getByRole("button", { name: "Send message" }).tap();
  await expect(visitor.locator(".contact-form [role=alert]")).toHaveText("Your message could not be sent. Please try again.");
  await expect(visitor.getByLabel("Message")).toHaveValue("Reject this message with the provider fixture.");
  await visitor.getByLabel("Message").fill("Accept this message with the provider fixture.");
  await visitor.getByRole("button", { name: "Send message" }).tap();
  await expect(visitor.locator(".contact-form [role=status]")).toContainText("accepted for delivery");
  await expect(visitor.locator(".contact-form [role=status]")).toContainText("Inbox receipt has not been verified");
  const sent = await (await request.get("http://127.0.0.1:3211/last")).json();
  expect(sent.to).toEqual(["recipient@example.test"]);
  expect(sent.reply_to).toBe("sender@example.test");
  expect(sent.hasIdempotencyKey).toBe(true);
  await visitor.close();
});
