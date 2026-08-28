import { expect, test, type Page } from "@playwright/test";
import { expectFullyVisible } from "./helpers/visibility";

/**
 * Behaviour shared by the section sidebar on all three public pages: it stays
 * put while the page scrolls, and scrolls internally rather than growing past
 * the viewport when it has more entries than fit.
 */

const PAGES = [
  { name: "CV", path: "/" },
  { name: "GitHub projects", path: "/projects" },
  { name: "Blog", path: "/blog" },
] as const;

function rail(page: Page) {
  return page.locator("aside");
}

test.describe("Section sidebar", () => {
  for (const target of PAGES) {
    test(`${target.name}: is present and fully visible`, async ({ page }) => {
      await page.goto(target.path);
      await expectFullyVisible(rail(page), `${target.name} sidebar`);
    });

    test(`${target.name}: does not scroll with the page content`, async ({ page }) => {
      await page.goto(target.path);
      const before = await rail(page).boundingBox();

      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(400);

      const after = await rail(page).boundingBox();
      expect(after!.y, `${target.name}: sidebar should stay at the same y`).toBeCloseTo(before!.y, 0);
      expect(after!.x, `${target.name}: sidebar should stay at the same x`).toBeCloseTo(before!.x, 0);

      // Still on screen at the bottom of a long page.
      await expectFullyVisible(rail(page), `${target.name} sidebar after scrolling`);
    });

    test(`${target.name}: is fixed, and content is not hidden underneath it`, async ({ page }) => {
      await page.goto(target.path);

      const position = await rail(page).evaluate((el) => getComputedStyle(el).position);
      expect(position, `${target.name}: sidebar should be fixed`).toBe("fixed");

      const railBox = (await rail(page).boundingBox())!;
      // `main` is full-width with left padding, so measure the inner content
      // column rather than the element box.
      const contentBox = (await page.locator("main > div").first().boundingBox())!;
      expect(
        contentBox.x,
        `${target.name}: content column should start right of the rail`,
      ).toBeGreaterThanOrEqual(railBox.x + railBox.width);
    });
  }

  test("the item list scrolls on its own when it is taller than the viewport", async ({ page }) => {
    // Short viewport so the CV's six sections plus header and footer overflow.
    await page.setViewportSize({ width: 1280, height: 460 });
    await page.goto("/");

    const nav = page.locator("aside nav");
    const overflowing = await nav.evaluate((el) => el.scrollHeight > el.clientHeight + 1);
    expect(overflowing, "the nav should overflow at this viewport height").toBe(true);

    const scrollable = await nav.evaluate((el) => getComputedStyle(el).overflowY);
    expect(["auto", "scroll"], "the nav should scroll internally").toContain(scrollable);

    // Scrolling inside the nav moves only the nav - the header and footer stay.
    const footer = page.locator("aside").getByRole("link", { name: "Email" });
    const footerBefore = (await footer.boundingBox())!;

    await nav.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await page.waitForTimeout(300);

    const scrolled = await nav.evaluate((el) => el.scrollTop);
    expect(scrolled, "the nav should have actually scrolled").toBeGreaterThan(0);

    const footerAfter = (await footer.boundingBox())!;
    expect(footerAfter.y, "the footer should not move when the nav scrolls").toBeCloseTo(footerBefore.y, 0);
    await expect(footer, "the footer should stay reachable").toBeVisible();

    // The rail itself must not grow past the viewport.
    const railBox = (await page.locator("aside").boundingBox())!;
    expect(railBox.height, "the rail should not exceed the viewport height").toBeLessThanOrEqual(461);
  });
});
