import { test, expect } from "@playwright/test";

test.describe("balvikas", () => {
  test("page renders centres without any full guru number in the text", async ({ page }) => {
    await page.goto("/balvikas");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Sri Sathya Sai Balvikas");

    // 7 centres, all masked until a human check passes.
    await expect(page.getByText(/Showing 7 of 7 centres/)).toBeVisible();
    await expect(page.getByText("96772 •••••")).toBeVisible();

    // The only full 10-digit number allowed in visible text is the central
    // Samithi number (public in the footer/contact section) — never a guru's.
    const text = await page.evaluate(() => document.body.innerText);
    const matches = text.match(/[6-9]\d{9}/g) ?? [];
    expect(matches.length).toBeGreaterThan(0); // central number is present
    const unique = [...new Set(matches)];
    expect(unique).toHaveLength(1);
    expect(unique[0]).toBe("9087951742");
  });

  test("area filter narrows the centre cards without a reload", async ({ page }) => {
    await page.goto("/balvikas");
    await page.getByRole("button", { name: "West KK Nagar", exact: true }).click();
    await expect(page.getByText(/Showing 1 of 7 centres/)).toBeVisible();
    await expect(page.getByRole("heading", { name: /West KK Nagar/ })).toBeVisible();
    await expect(page.locator("#centres").getByText("Smt. Priyadarshini V")).toBeVisible();

    await page.getByRole("button", { name: "All Areas", exact: true }).click();
    await expect(page.getByText(/Showing 7 of 7 centres/)).toBeVisible();
  });

  test("tap-to-reveal requires the human check, then shows one number", async ({ page }) => {
    await page.goto("/balvikas");
    // No full number is visible before the check.
    await expect(page.getByText("+91 98765 43210")).toHaveCount(0);

    await page.getByRole("button", { name: "Show Number" }).first().click();
    const label = page.locator("label[for^='reveal-']").first();
    await expect(label).toContainText(/Human check/i);
    const [a, b] = (await label.innerText()).match(/\d+/g)!.map(Number);
    await page.locator("input[id^='reveal-']").first().fill(String(a + b));
    await page.locator("form").filter({ hasText: "Human check" }).getByRole("button", { name: "Show Number" }).click();

    const call = page.getByRole("link", { name: "Call Guru" }).first();
    await expect(call).toBeVisible();
    await expect(call).toHaveAttribute("href", "tel:+919876543210");
    await expect(page.getByRole("link", { name: "WhatsApp" }).first()).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/919876543210/,
    );
  });

  test("enquiry form validates the parent's mobile number", async ({ page }) => {
    await page.goto("/balvikas");
    await page.locator("#bv-parent-name").fill("QA Parent");
    await page.locator("#bv-phone").fill("12345");
    await page.locator("#bv-age").fill("6");
    await page.locator("#bv-centre").selectOption({ index: 1 });
    await page.getByRole("button", { name: "Send Enquiry" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /valid 10-digit mobile/i })).toBeVisible();
  });

  test("mobile layout has no horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/balvikas");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
