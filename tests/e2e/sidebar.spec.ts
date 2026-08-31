import { expect, test, type Page } from "@playwright/test";
import { expectFullyVisible } from "./helpers/visibility";

/**
 * Behaviour shared by the section sidebar on all three public pages: it stays
 * put while the page scrolls, and scrolls internally rather than growing past
 * the viewport when it has more entries than fit.
 */

const PAGES = [
  { name: "CV", path: "/", navLabel: "CV" },
  { name: "GitHub projects", path: "/projects", navLabel: "GitHub" },
  { name: "Blog", path: "/blog", navLabel: "Blog" },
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

    test(`${target.name}: does not scroll with the page content (direct load)`, async ({ page }) => {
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

    /**
     * Regression guard, and the case a direct load cannot catch.
     *
     * The page-transition wrapper used to animate `transform`, and *any*
     * non-`none` transform on an ancestor - including the identity matrix that
     * `translateY(0)` leaves behind - makes a `position: fixed` child resolve
     * against that ancestor instead of the viewport. The class is only applied
     * after a client-side navigation, so the sidebar was fixed on a direct load
     * and scrolled away with the content once you navigated.
     */
    test(`${target.name}: stays fixed after navigating to it`, async ({ page }) => {
      // Start somewhere else, then navigate with the top nav.
      const start = target.path === "/" ? "/blog" : "/";
      await page.goto(start);
      await page.getByRole("banner").getByRole("link", { name: target.navLabel, exact: true }).click();
      await expect(page).toHaveURL(target.path);
      await page.waitForTimeout(600);

      const before = await rail(page).boundingBox();

      await page.evaluate(() => window.scrollTo(0, 1500));
      await page.waitForTimeout(400);

      const after = await rail(page).boundingBox();
      expect(
        after!.y,
        `${target.name}: sidebar must not scroll away after client-side navigation`,
      ).toBeCloseTo(before!.y, 0);

      // No ancestor may create a containing block for the fixed rail.
      const transformedAncestor = await rail(page).evaluate((el) => {
        let node = el.parentElement;
        while (node && node !== document.documentElement) {
          const cs = getComputedStyle(node);
          if (cs.transform !== "none" || cs.filter !== "none" || cs.perspective !== "none") {
            return `${node.tagName.toLowerCase()}.${node.className} (transform: ${cs.transform})`;
          }
          node = node.parentElement;
        }
        return null;
      });
      expect(
        transformedAncestor,
        `${target.name}: an ancestor with a transform/filter breaks position:fixed`,
      ).toBeNull();

      await expectFullyVisible(rail(page), `${target.name} sidebar after navigating and scrolling`);
    });

    test(`${target.name}: pins the contact footer to the bottom of the rail`, async ({ page }) => {
      await page.goto(target.path);
      const sidebar = rail(page);

      // The same footer on every page, so email, LinkedIn and the admin area
      // are reachable from anywhere on the site.
      await expect(sidebar.getByRole("link", { name: "Email" })).toBeVisible();
      await expect(sidebar.getByRole("link", { name: "LinkedIn" })).toBeVisible();
      await expect(sidebar.getByRole("link", { name: "Admin" })).toBeVisible();

      const railBox = (await sidebar.boundingBox())!;
      const footerBox = (await sidebar.getByRole("link", { name: "Admin" }).boundingBox())!;

      // Sitting in the bottom portion of the rail, near its lower edge.
      const gapFromBottom = railBox.y + railBox.height - (footerBox.y + footerBox.height);
      expect(gapFromBottom, `${target.name}: footer should hug the bottom of the rail`).toBeLessThan(60);
      expect(gapFromBottom).toBeGreaterThanOrEqual(0);

      // The rail spans exactly the band between the two fixed bars.
      const headerBox = (await page.getByRole("banner").boundingBox())!;
      const siteFooterBox = (await page.getByRole("contentinfo").boundingBox())!;

      expect(railBox.y, `${target.name}: rail should start at the header's bottom edge`).toBeCloseTo(
        headerBox.y + headerBox.height,
        0,
      );
      expect(
        railBox.y + railBox.height,
        `${target.name}: rail should stop at the site footer's top edge`,
      ).toBeCloseTo(siteFooterBox.y, 0);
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
