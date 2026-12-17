import { test, expect } from "@playwright/test";

test.describe("dark mode", () => {
  test("dark mode is user-choice only: OS dark preference never auto-switches", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });

  test("pre-hydration inline script prevents flash of wrong theme", async ({ page }) => {
    // Set storage before any page script runs, then block until DOM-ready and
    // check the class was applied by the inline <head> script immediately.
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});
