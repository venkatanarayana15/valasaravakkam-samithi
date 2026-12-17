import { test, expect } from "@playwright/test";
import { ADMIN_PORT } from "./admin.port";

/**
 * Admin CMS UI e2e — runs against the REAL admin server (admin/server.mjs)
 * started by the `admin` Playwright project's webServer (tests/e2e/admin-server.cjs).
 *
 * Uses a throwaway data dir so the developer's real CMS data is never touched:
 * the webServer runs with ADMIN_DATA_DIR + ADMIN_UPLOAD_DIR pointing at a
 * temp dir inside qa-runs.
 */

const ADMIN_URL = `http://127.0.0.1:${ADMIN_PORT}`;

// The webServer writes the same token here before tests start (shared secret).
const ADMIN_TOKEN = process.env.E2E_ADMIN_TOKEN || "";

test.describe("admin SPA", () => {
  test.use({ baseURL: ADMIN_URL });

  test.describe.configure({ mode: "serial" });

  let page: import("@playwright/test").Page;

  test.beforeEach(async ({ browser }) => {
    const context = await browser.newContext();
    page = await context.newPage();
    await page.addInitScript((token) => {
      sessionStorage.setItem("samithi_admin_token", token);
    }, ADMIN_TOKEN);
  });

  test.afterEach(async () => {
    await page.context().close();
  });

  test("dashboard renders clear section cards with live counts", async () => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Samithi Admin" })).toBeVisible();

    const view = page.locator("#view");
    await expect(view).toContainText("Welcome back");
    await expect(view).toContainText("Website content");
    await expect(view).toContainText("Settings");

    // One card per manageable area, each explaining what it changes.
    await expect(page.locator(".manage-card").first()).toBeVisible();
    await expect(page.locator(".manage-card").filter({ hasText: "Upcoming Events" })).toBeVisible();
    await expect(page.locator(".manage-card").filter({ hasText: "Site Settings" })).toBeVisible();

    // A card opens its section.
    await page.locator(".manage-card").filter({ hasText: "Upcoming Events" }).click();
    await expect(page.locator("#breadcrumb")).toContainText("Upcoming Events");
  });

  test("sidebar navigation lists every collection with counts", async () => {
    await page.goto("/");
    const nav = page.locator("#nav");
    // Accessible names carry an emoji prefix ("🖼️ Gallery Folders"), so match
    // by text content instead.
    for (const label of ["Dashboard", "Site Settings", "Upcoming Events", "Weekly Services", "Coordinators", "Counters & Stats", "Members", "Balvikas Children"]) {
      await expect(nav.getByRole("button").filter({ hasText: label })).toBeAttached();
    }
    // Gallery and Homepage Memories are distinct destinations.
    await expect(nav.getByRole("button").filter({ hasText: "Gallery Folders" })).toHaveCount(1);
    await expect(nav.getByRole("button").filter({ hasText: "Homepage Memories" })).toHaveCount(1);
    // Counts render next to collection labels.
    await expect(nav.locator(".count").first()).toBeVisible();
  });

  test("live content chip shows the samithi and reload pulls external changes", async ({ request }) => {
    await page.goto("/");
    await expect(page.locator("#live-source")).toContainText("Live · Valasaravakkam Samithi");

    // Simulate another convenor editing the same live store.
    const headers = { Authorization: `Bearer ${ADMIN_TOKEN}` };
    const current = await (await request.get(`${ADMIN_URL}/api/services`, { headers })).json();
    current.push({ icon: "fa-om", title: "E2E Reloaded Service", description: "Added outside the SPA." });
    const put = await request.put(`${ADMIN_URL}/api/services`, { headers, data: current });
    expect(put.ok()).toBeTruthy();

    // The admin reloads the live content instead of keeping its login snapshot.
    await page.locator("#reload-live").click();
    await page.locator("#nav").getByRole("button").filter({ hasText: /Weekly Services/ }).click();
    await expect(page.locator("#view")).toContainText("E2E Reloaded Service");
  });

  test("theme toggle persists dark mode", async () => {
    await page.goto("/");
    await page.locator("#theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const stored = await page.evaluate(() => localStorage.getItem("samithi-admin-theme"));
    expect(stored).toBe("dark");
  });

  test("coordinator CRUD: create via quick-add, validation, save-all persists", async () => {
    await page.goto("/");

    // Navigate to the coordinators collection.
    await page.locator("#nav").getByRole("button").filter({ hasText: /Coordinators/ }).click();
    await expect(page.locator("#breadcrumb")).toContainText("Coordinators");

    // Rows render with the seeded convenor.
    const rows = page.locator(".row");
    await expect(rows.first()).toBeVisible();
    const countBefore = await rows.count();

    // Quick add → "Add Coordinator" (dropdown strips the trailing 's').
    await page.locator("#quick-add-btn").click();
    const dd = page.locator("#quick-add-dropdown");
    await expect(dd).toHaveClass(/open/);
    await dd.locator(".quick-add-item").filter({ hasText: /Add Coordinator/ }).click();

    // Editor overlay: name is required (VALIDATION_RULES.coordinators).
    const overlay = page.locator(".overlay");
    await expect(overlay).toBeVisible();

    // Create with empty name → blocked by validation, overlay stays.
    await overlay.getByRole("button", { name: /Create/ }).click();
    await expect(overlay).toBeVisible();

    // Fill and create for real.
    await overlay.locator("input[type=text]").first().fill("E2E New Coordinator");
    await overlay.getByRole("button", { name: /Create/ }).click();
    await expect(overlay).toBeHidden();
    await expect(page.locator(".toast", { hasText: /Added/ })).toBeVisible();
    await expect(page.locator(".row")).toHaveCount(countBefore + 1, { timeout: 10_000 });

    // Save-all persists to the backend and the save-state clears the dirty flag.
    await page.locator("#save-all").click();
    await expect(page.locator("#save-state")).toContainText("All changes saved", { timeout: 15_000 });
  });

  test("event editor round-trips start/end times and draft→publish bar", async () => {
    await page.goto("/");
    await page.locator("#nav").getByRole("button").filter({ hasText: "Upcoming Events" }).click();
    await page.getByRole("button", { name: /Add Event/ }).click();

    const overlay = page.locator(".overlay");
    await expect(overlay).toBeVisible();
    await overlay.locator('[name="title"]').fill("E2E Dated Event");
    await overlay.locator('[name="startsAt"]').fill("2027-01-15T17:30");
    await overlay.locator('[name="endsAt"]').fill("2027-01-15T21:00");
    await expect(overlay.locator(".aside-note")).toContainText(/Visible on the site until/i);

    await overlay.getByRole("button", { name: /Create/ }).click();
    await expect(overlay).toBeHidden();
    await expect(page.locator("#publish-bar")).toBeVisible();

    await page.locator("#publish-save").click();
    await expect(page.locator("#save-state")).toContainText("All changes saved", { timeout: 15_000 });
    await expect(page.locator("#publish-bar")).toBeHidden();

    const headers = { Authorization: `Bearer ${ADMIN_TOKEN}` };
    const saved = await (await page.request.get(`${ADMIN_URL}/api/events`, { headers })).json();
    const event = saved.find((e: { title?: string }) => e.title === "E2E Dated Event");
    expect(event?.startsAt).toBe("2027-01-15T17:30:00+05:30");
    expect(event?.endsAt).toBe("2027-01-15T21:00:00+05:30");

    // Reopening shows the same local values in the date/time pickers.
    await page.locator(".row").filter({ hasText: "E2E Dated Event" }).getByRole("button", { name: /Edit/ }).click();
    await expect(overlay).toBeVisible();
    await expect(overlay.locator('[name="startsAt"]')).toHaveValue("2027-01-15T17:30");
    await expect(overlay.locator('[name="endsAt"]')).toHaveValue("2027-01-15T21:00");
    await page.keyboard.press("Escape");
    await expect(overlay).toBeHidden();
  });

  test("site settings tabs show live values and switch panels", async () => {
    await page.goto("/");
    await page.locator("#nav").getByRole("button").filter({ hasText: "Site Settings" }).click();

    await expect(page.locator(".settings-tab.active")).toContainText("Identity");
    await expect(page.locator("#sc-name")).toHaveValue("Valasaravakkam Samithi");
    await expect(page.locator(".settings-preview-name")).toContainText("Valasaravakkam Samithi");

    await page.locator(".settings-tab").filter({ hasText: "Contact" }).click();
    await expect(page.locator(".settings-tab.active")).toContainText("Contact");
    await expect(page.locator("#sc-email")).toHaveValue("valasaravakkamsamithi1@gmail.com");

    await page.locator(".settings-tab").filter({ hasText: "Navigation" }).click();
    const site = await (await page.request.get(`${ADMIN_URL}/api/site`)).json();
    await expect(page.locator(".settings-panel:visible .repeat-row")).toHaveCount(site.siteconfig.navLinks.length);
  });

  test("gallery folder editor uploads photos, reorders them and persists", async () => {
    const headers = { Authorization: `Bearer ${ADMIN_TOKEN}` };
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
      "base64",
    );

    await page.goto("/");
    await page.locator("#nav").getByRole("button").filter({ hasText: "Gallery Folders" }).click();
    await page.locator(".row").first().getByRole("button", { name: /Edit/ }).click();

    const overlay = page.locator(".overlay");
    await expect(overlay).toBeVisible();
    const cards = overlay.locator(".gallery-edit-card");
    const before = await cards.count();

    // Upload two photos through the gallery editor's multi-file dropzone.
    const fileInput = overlay.locator('.image-drop input[type="file"]');
    for (const [i, name] of ["e2e-gallery-a.png", "e2e-gallery-b.png"].entries()) {
      const uploaded = page.waitForResponse(
        (r) => r.url().includes("/api/upload") && r.request().method() === "POST",
      );
      await fileInput.setInputFiles({ name, mimeType: "image/png", buffer: png });
      expect((await uploaded).status()).toBe(200);
      await expect(cards).toHaveCount(before + i + 1, { timeout: 10_000 });
    }

    await expect(cards.first().locator("img")).toHaveAttribute("src", /\/uploads\//);
    await expect(cards.first().getByRole("button", { name: /Move left/i })).toBeDisabled();
    await expect(cards.first().getByRole("button", { name: /Move right/i })).toBeEnabled();
    await expect(cards.last().getByRole("button", { name: /Move right/i })).toBeDisabled();

    await overlay.getByRole("button", { name: /Save folder/ }).click();
    await expect(overlay).toBeHidden();
    await expect(page.locator("#publish-bar")).toBeVisible();

    await page.locator("#publish-save").click();
    await expect(page.locator("#save-state")).toContainText("All changes saved", { timeout: 15_000 });

    const gallery = await (await page.request.get(`${ADMIN_URL}/api/gallery`, { headers })).json();
    expect(gallery[0].images.length).toBe(before + 2);
  });

  test("command palette opens with Ctrl+K and navigates", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");
    const overlay = page.locator("#cmd-overlay");
    await expect(overlay).toBeVisible();

    await page.keyboard.type("events");
    await page.keyboard.press("Enter");
    await expect(page.locator("#breadcrumb")).toContainText(/Events/i);
  });

  test("upload flow accepts a PNG and stores it server-side", async () => {
    await page.goto("/");
    await page.locator("#nav").getByRole("button").filter({ hasText: /Homepage Memories/ }).click();
    await page.locator("#quick-add-btn").click();
    await page.locator("#quick-add-dropdown").locator(".quick-add-item").filter({ hasText: /Add Homepage Memory/ }).click();

    const overlay = page.locator(".overlay");
    await expect(overlay).toBeVisible();

    // Minimal valid PNG (1x1).
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
      "base64",
    );
    // The upload POST is asserted via the persistent preview path (the toast
    // auto-dismisses after ~2.8s, which races under parallel load).
    const uploadPromise = page.waitForResponse(
      (r) => r.url().includes("/api/upload") && r.request().method() === "POST",
    );
    await overlay.locator("input[type=file]").setInputFiles({
      name: "e2e-upload.png",
      mimeType: "image/png",
      buffer: png,
    });
    const uploadRes = await uploadPromise;
    expect(uploadRes.status(), "upload POST must succeed").toBe(200);

    // Preview renders the returned /uploads/… path (persistent UI state).
    await expect(overlay.locator(".image-preview .path")).toContainText("/uploads/", { timeout: 10_000 });
  });

  test("activity log and version history panels open", async () => {
    await page.goto("/");
    await page.locator("#activity-toggle").click();
    await expect(page.locator("#activity-panel")).toHaveClass(/open/);
    await page.locator("#activity-panel .btn-ghost").click();

    await page.locator("#version-toggle").click();
    await expect(page.locator("#version-panel")).toHaveClass(/open/);
  });

  test("logout-ish: bad token keeps UI usable, prompts again", async () => {
    // A wrong token must NOT blank the dashboard: private collections fail,
    // but public content still renders (documented resilience behaviour).
    const context = await (page.context().browser() as import("@playwright/test").Browser).newContext();
    const p2 = await context.newPage();
    await p2.addInitScript(() => {
      sessionStorage.setItem("samithi_admin_token", "definitely-wrong-token");
    });
    await p2.goto("/");
    await expect(p2.getByRole("heading", { name: "Samithi Admin" })).toBeVisible();
    await expect(p2.locator("#view")).toContainText(/Welcome back|Dashboard/i);
    await context.close();
  });

  test("no console errors on dashboard and collection views", async () => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await page.locator("#nav").getByRole("button", { name: /Services/i }).click();
    await page.locator("#nav").getByRole("button", { name: /Coordinators/i }).click();
    expect(errors).toEqual([]);
  });
});
