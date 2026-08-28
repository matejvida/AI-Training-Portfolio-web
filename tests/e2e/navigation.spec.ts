import { expect, test, type Page } from "@playwright/test";
import { effectiveOpacity, expectFullyVisible } from "./helpers/visibility";

/** The page's main content wrapper, whose opacity the transition animates. */
function content(page: Page) {
  return page.locator("main");
}

const PAGES = [
  { name: "CV", path: "/", heading: /Hi, I'm/ },
  { name: "GitHub", path: "/projects", heading: "GitHub Projects" },
  { name: "Blog", path: "/blog", heading: "Blog" },
] as const;

test.describe("Top navigation", () => {
  test("shows all three tabs on every page", async ({ page }) => {
    for (const target of PAGES) {
      await page.goto(target.path);
      const nav = page.getByRole("banner");
      for (const tab of PAGES) {
        await expect(nav.getByRole("link", { name: tab.name, exact: true })).toBeVisible();
      }
    }
  });

  test("navigates between every pair of pages and leaves content visible", async ({ page }) => {
    await page.goto("/");

    // Every ordered pair, so no single transition direction goes untested.
    for (const from of PAGES) {
      for (const to of PAGES) {
        if (from.path === to.path) continue;

        await page.goto(from.path);
        await page.getByRole("banner").getByRole("link", { name: to.name, exact: true }).click();
        await expect(page).toHaveURL(to.path);

        await expectFullyVisible(content(page), `${from.name} -> ${to.name}: main content`);
        await expect(page.getByRole("heading", { name: to.heading })).toBeVisible();
      }
    }
  });

  /**
   * Regression guard. Page transitions were previously built with Framer
   * Motion's AnimatePresence exit animation, which the App Router breaks: the
   * exit ran over the *incoming* page and left it stuck at `opacity: 0`. The
   * content was in the DOM the whole time, so `toBeVisible()` still passed -
   * only an opacity check catches it.
   */
  test("content never gets stuck transparent after navigating", async ({ page }) => {
    await page.goto("/");

    for (const target of [...PAGES.slice(1), PAGES[0], ...PAGES.slice(1)]) {
      await page.getByRole("banner").getByRole("link", { name: target.name, exact: true }).click();
      await expect(page).toHaveURL(target.path);

      await expect
        .poll(() => effectiveOpacity(content(page)), {
          message: `${target.name}: content should settle at full opacity`,
          timeout: 8_000,
        })
        .toBeGreaterThan(0.99);
    }
  });

  test("marks the current page as active", async ({ page }) => {
    for (const target of PAGES) {
      await page.goto(target.path);
      const nav = page.getByRole("banner");

      await expect(
        nav.getByRole("link", { name: target.name, exact: true }),
        `${target.name} tab should be marked current on ${target.path}`,
      ).toHaveAttribute("aria-current", "page");

      // Exactly one tab is ever current.
      await expect(nav.locator("a[aria-current]")).toHaveCount(1);
    }
  });

  test("direct loads render immediately without a transparent flash", async ({ page }) => {
    // The enter animation is intentionally skipped on first paint; a cold load
    // should never sit blank while it hydrates.
    for (const target of PAGES) {
      await page.goto(target.path, { waitUntil: "domcontentloaded" });
      expect(
        await effectiveOpacity(content(page)),
        `${target.name}: direct load should be opaque immediately`,
      ).toBeGreaterThan(0.99);
    }
  });

  test("browser back and forward keep content visible", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("link", { name: "Blog", exact: true }).click();
    await expect(page).toHaveURL("/blog");
    await page.getByRole("banner").getByRole("link", { name: "GitHub", exact: true }).click();
    await expect(page).toHaveURL("/projects");

    await page.goBack();
    await expect(page).toHaveURL("/blog");
    await expectFullyVisible(content(page), "after back");

    await page.goForward();
    await expect(page).toHaveURL("/projects");
    await expectFullyVisible(content(page), "after forward");
  });

  test("survives rapid successive navigation", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("banner");

    await nav.getByRole("link", { name: "GitHub", exact: true }).click();
    await nav.getByRole("link", { name: "Blog", exact: true }).click();
    await nav.getByRole("link", { name: "CV", exact: true }).click();

    await expect(page).toHaveURL("/");
    await expectFullyVisible(content(page), "after rapid navigation");
  });

  test("re-clicking the current page keeps it visible", async ({ page }) => {
    await page.goto("/blog");
    const link = page.getByRole("banner").getByRole("link", { name: "Blog", exact: true });
    await link.click();
    await link.click();
    await expectFullyVisible(content(page), "after re-clicking current page");
  });

  test("the admin link in the CV sidebar reaches the admin page", async ({ page }) => {
    await page.goto("/");
    await page.locator("aside").getByRole("link", { name: "Admin" }).click();
    await expect(page).toHaveURL("/admin");
    await expectFullyVisible(content(page), "admin page content");
  });

  test("is hidden on the admin area, which has its own way back", async ({ page }) => {
    await page.goto("/admin");

    // The admin area is a private tool, not part of the public site's nav.
    await expect(page.getByRole("banner")).toHaveCount(0);
    for (const tab of PAGES) {
      await expect(page.getByRole("link", { name: tab.name, exact: true })).toHaveCount(0);
    }

    // ...replaced by an explicit link back to the site.
    const back = page.getByRole("link", { name: /Return to the main page/ });
    await expectFullyVisible(back, "return-to-main-page link");
    await expect(back).toHaveAttribute("href", "/");

    await back.click();
    await expect(page).toHaveURL("/");
    await expectFullyVisible(content(page), "CV content after returning from admin");
  });
});
