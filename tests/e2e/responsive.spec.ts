import { expect, test } from "@playwright/test";
import { profile } from "@/data/profile";
import { blogPostSeed } from "@/data/blogPosts";
import { sections } from "@/lib/sections";
import { expectFullyVisible, expectNoOverlap, expectWithinViewport } from "./helpers/visibility";

const MOBILE = { width: 390, height: 844 };

/**
 * Mobile layout. Below the `md` breakpoint the desktop rail is replaced by a
 * collapsible bar that stacks *under* the global top nav - spacing that is
 * hand-tuned in several files at once, so it is worth pinning down.
 */
test.describe("Mobile layout", () => {
  test.use({ viewport: MOBILE });

  test("CV page: content clears both stacked bars", async ({ page }) => {
    await page.goto("/");

    // The desktop rail is hidden at this width.
    await expect(page.locator("aside")).toBeHidden();

    const heading = page.getByRole("heading", { level: 1 });
    await expectFullyVisible(heading, "hero heading on mobile");
    await expectWithinViewport(heading, "hero heading on mobile");

    // Nothing should be hiding under the fixed bars (48px nav + ~52px section bar).
    const top = await heading.evaluate((el) => el.getBoundingClientRect().top);
    expect(top, "hero heading should sit below the stacked fixed bars").toBeGreaterThan(95);
  });

  test("CV page: the section menu opens and navigates", async ({ page }) => {
    await page.goto("/");

    const toggle = page.getByRole("button", { name: "Toggle section menu" });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    for (const section of sections) {
      await expect(
        page.getByRole("button", { name: section.label, exact: true }),
        `mobile menu item "${section.label}"`,
      ).toBeVisible();
    }

    await page.getByRole("button", { name: "Skills", exact: true }).click();
    // Selecting an item closes the menu and scrolls to the section.
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect
      .poll(() =>
        page.locator("#skills").evaluate((el) => {
          const r = el.getBoundingClientRect();
          return r.top < window.innerHeight && r.bottom > 0;
        }),
      )
      .toBe(true);
  });

  test("CV page: the chat button never covers the availability badges", async ({ page }) => {
    await page.goto("/");
    const chatButton = page.getByRole("button", { name: "Open chat" });

    // Regression guard, checked at several scroll depths - the button is fixed,
    // so content moves underneath it as the page scrolls.
    for (const y of [0, 200, 400, 600]) {
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await page.waitForTimeout(150);

      for (const text of [
        profile.availability.commitment,
        profile.availability.workStyle,
        profile.availability.onSite,
      ]) {
        const badge = page.locator("#about span").filter({ hasText: text }).first();
        await expectNoOverlap(badge, chatButton, `badge "${text.slice(0, 24)}" at scrollY=${y}`);
      }
    }
  });

  test("blog: posts and the collapsible post menu work", async ({ page }) => {
    await page.goto("/blog");

    await expect(page.locator("aside")).toBeHidden();
    await expect(page.locator("article")).toHaveCount(blogPostSeed.length);

    const toggle = page.getByRole("button", { name: "Toggle section menu" });
    await toggle.click();
    const target = blogPostSeed[1]!;
    await page.getByRole("button", { name: target.title, exact: true }).click();

    const card = page.locator(`#${target.slug}`);
    await expectFullyVisible(card, `post "${target.title}" on mobile`);
    const top = await card.evaluate((el) => el.getBoundingClientRect().top);
    expect(top, "post should scroll clear of the stacked bars").toBeGreaterThan(40);
  });

  test("projects page renders as a single column", async ({ page }) => {
    await page.goto("/projects");
    const cards = page.locator("article");
    await expect(cards.first()).toBeVisible();

    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    // Stacked, not side by side.
    expect(second!.y, "cards should stack vertically on mobile").toBeGreaterThan(first!.y);
  });

  test("no page scrolls sideways", async ({ page }) => {
    for (const path of ["/", "/projects", "/blog", "/admin"]) {
      await page.goto(path);
      const overflows = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflows, `${path} should not scroll horizontally on mobile`).toBe(false);
    }
  });

  test("top navigation still works", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("link", { name: "Blog", exact: true }).click();
    await expect(page).toHaveURL("/blog");
    await expectFullyVisible(page.locator("main"), "blog content on mobile");
  });
});

test.describe("Tablet layout", () => {
  test.use({ viewport: { width: 900, height: 1000 } });

  test("the desktop rail is shown and content is not hidden behind it", async ({ page }) => {
    await page.goto("/");

    const aside = page.locator("aside");
    await expect(aside).toBeVisible();

    const rail = (await aside.boundingBox())!;
    const heading = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
    expect(heading.x, "content should start to the right of the fixed rail").toBeGreaterThanOrEqual(
      rail.x + rail.width,
    );
  });
});
