// Playwright smoke: routes render, 404 fallback works, sandbox controls exist,
// zero console/page errors. Runs against `vite preview` after a VITE_BASE build.
// MIT License.
import { test, expect } from "@playwright/test";

const BASE = process.env.PLAYWRIGHT_BASE ?? "/";

test.describe("portal smoke", () => {
  const consoleErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(String(err)));
  });

  test.afterEach(() => {
    expect(consoleErrors, `console/page errors: ${consoleErrors.join(" | ")}`).toEqual([]);
    consoleErrors.length = 0;
  });

  test("home renders the hero and navigation", async ({ page }) => {
    await page.goto(BASE);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("production-ready web apps");
    await expect(page.getByRole("link", { name: "Reader", exact: true })).toBeVisible();
  });

  test("reader loads tutorial content with search and filters", async ({ page }) => {
    await page.goto(`${BASE}reader`);
    await expect(page.getByText("Part 0 · Introduction & Setup")).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/Search titles/i).fill("Auth");
    await expect(page.getByText("Part 7 · Auth & Sessions")).toBeVisible();
  });

  test("unknown route falls back to the 404 page (SPA fallback)", async ({ page }) => {
    await page.goto(`${BASE}definitely/not/a/route`);
    await expect(page.getByText("Page not found")).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
  });

  test("downloads page exposes direct file links", async ({ page }) => {
    await page.goto(`${BASE}library`);
    await expect(page.getByText("Main book (PDF)")).toBeVisible();
    const pdfLink = page.locator('a[download][href$="books/companion-workbook.pdf"]');
    await expect(pdfLink).toBeVisible();
    await expect(page.locator('a[download][href$="part-08-api-tests-deployment.md"]')).toBeVisible();
  });

  test("embedded sandbox mounts with its control set", async ({ page }) => {
    await page.goto(`${BASE}live-demo`);
    await expect(page.getByText("Running in client-side sandbox mode")).toBeVisible();
    await expect(page.getByRole("button", { name: /Reset \/ Sandbox State/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /View Source \/ Open Tutorial Step/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Full screen/ })).toBeVisible();
  });

  test("3D page renders canvas or explicit fallback (never a stuck spinner)", async ({ page }) => {
    await page.goto(`${BASE}game`);
    await page.waitForTimeout(1500);
    const canvas = page.locator("canvas");
    const fallback = page.getByText(/3D unavailable|2D map/);
    await expect(canvas.or(fallback)).toBeVisible();
  });

  test("assessments page shows tracker, quiz bank, and export controls", async ({ page }) => {
    await page.goto(`${BASE}assessments`);
    await expect(page.getByRole("heading", { name: /Mastery tracker/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Export JSON/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Export CSV/ })).toBeVisible();
    await expect(page.getByText(/Portal quiz bank/)).toBeVisible({ timeout: 15000 });
  });
});
