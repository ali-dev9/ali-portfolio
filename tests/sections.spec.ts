import { expect, test } from "@playwright/test";

function pdf(value: string) {
  const body = "BT /F1 16 Tf 40 110 Td (" + value + ") Tj ET\n";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 240 150] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    "<< /Length " + body.length + " >>\nstream\n" + body + "endstream",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let text = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = text.length;
    text += (index + 1) + " 0 obj\n" + object + "\nendobj\n";
    return offset;
  });
  const xref = text.length;
  text += "xref\n0 6\n0000000000 65535 f \n";
  text += offsets.map((offset) => String(offset).padStart(10, "0") + " 00000 n \n").join("");
  text += "trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n" + xref + "\n%%EOF\n";
  return Buffer.from(text);
}

test("research and experience visibility, About photo and stable CV replacement", async ({ page, browser }) => {
  const visitor = await browser.newPage();
  const entry = "/" + process.env.OWNER_ENTRY;
  try { await page.goto(entry); } catch { throw new Error("Studio navigation failed."); }
  await page.getByLabel("Username").fill(process.env.OWNER_USERNAME!);
  await page.getByLabel("Password").fill(process.env.LOCAL_OWNER_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  const tab = (name: string) => page.getByRole("button", { name, exact: true });
  const publish = async () => {
    await tab("Publish").click();
    await expect(page.getByText("Published successfully.")).toBeVisible();
  };
  const save = async () => {
    await tab("Save draft").click();
    await expect(page.getByText("Draft saved.")).toBeVisible();
  };

  await tab("Research & publications").click();
  await page.getByRole("button", { name: /^Omission-Based Misleading News/ }).click();
  await page.getByLabel("Include when published").check();
  await tab("Experience").click();
  await page.getByRole("button", { name: "Freelance Draft only" }).click();
  await page.getByLabel("Include when published").check();
  await publish();
  expect((await visitor.request.get("/experience")).status()).toBe(404);
  await visitor.goto("/research");
  await expect(visitor.getByText("Ongoing", { exact: true })).toBeVisible();
  await expect(visitor.getByRole("heading", { name: "Publications" })).toHaveCount(0);

  await page.getByLabel("Client or organization").fill("Example organization");
  await page.getByLabel("Start month").fill("2026-01");
  await page.getByLabel("Ongoing").check();
  await page.getByLabel("Contribution").fill("A local verification entry.");
  await tab("Research & publications").click();
  await page.getByRole("button", { name: /^Omission-Based Misleading News/ }).click();
  await page.getByRole("combobox", { name: /Status/ }).selectOption("Published");
  await page.getByLabel("Venue").fill("Example venue");
  await page.getByRole("textbox", { name: "Year", exact: true }).fill("2026");
  await page.getByLabel("DOI").fill("10.1234/example");
  await tab("About").click();
  await page.getByLabel("Short bio").fill("A local preview biography.");
  await page.getByLabel("Interests (comma-separated)").fill("Hiking, Public speaking");
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 20;
    canvas.height = 10;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#1453d1";
    ctx.fillRect(0, 0, 20, 10);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.getByLabel("Interest photo (optional)").setInputFiles({ name: "fixture.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  await expect(page.getByText("File uploaded.", { exact: false })).toBeVisible();
  await page.getByLabel("Photo alt text").fill("An image for the local test");
  await tab("CV").click();
  expect((await visitor.request.get("/cv")).status()).toBe(404);
  const first = pdf("First CV");
  const second = pdf("Second CV");
  const upload = async (buffer: Buffer) => {
    await page.getByLabel("General CV PDF").setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer });
    await expect(page.getByText("File uploaded.", { exact: false })).toBeVisible();
  };
  await upload(first);
  await publish();

  await visitor.goto("/research");
  await expect(visitor.getByRole("heading", { name: "Publications" })).toBeVisible();
  await expect(visitor.getByText("Example venue · 2026")).toBeVisible();
  await visitor.goto("/experience");
  await expect(visitor.getByText("Example organization", { exact: false })).toBeVisible();
  await visitor.goto("/about");
  await expect(visitor.getByText("Hiking")).toBeVisible();
  const photo = visitor.getByRole("img", { name: "An image for the local test" });
  await expect(photo).toBeVisible();
  await expect(photo).toHaveJSProperty("naturalWidth", 20);
  await visitor.goto("/");
  const stable = await visitor.getByRole("link", { name: "View CV" }).getAttribute("href");
  expect(stable).toBe("/cv");
  expect((await (await visitor.request.get(stable!)).body()).equals(first)).toBe(true);

  await page.getByLabel("General CV PDF").setInputFiles({ name: "invalid.pdf", mimeType: "application/pdf", buffer: Buffer.from("Invalid contents. I am a test.") });
  await expect(page.getByText("Choose a valid PDF document.")).toBeVisible();
  expect((await (await visitor.request.get(stable!)).body()).equals(first)).toBe(true);
  await upload(second);
  const draftPdf = await page.getByRole("link", { name: "Open draft PDF" }).getAttribute("href");
  expect((await visitor.request.get(draftPdf!)).status()).toBe(404);
  await save();
  expect((await (await visitor.request.get(stable!)).body()).equals(first)).toBe(true);
  await publish();
  expect((await (await visitor.request.get(stable!)).body()).equals(second)).toBe(true);
  await visitor.close();
});
