import { expect, test, type Page } from "@playwright/test";
import { profile } from "@/data/profile";
import { expectFullyVisible } from "./helpers/visibility";

/**
 * The fixed site frame: `TopNav` pinned to the top, `SiteFooter` pinned to the
 * bottom, page content scrolling in the band between them.
 */

const PUBLIC_PAGES = [
  { name: "CV", path: "/" },
  { name: "GitHub projects", path: "/projects" },
  { name: "Blog", path: "/blog" },
] as const;

const header = (page: Page) => page.getByRole("banner");
const footer = (page: Page) => page.getByRole("contentinfo");

async function scrollToBottom(page: Page) {
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
}

test.describe("Site footer", () => {
  for (const target of PUBLIC_PAGES) {
    test(`${target.name}: shows the footer, pinned to the bottom of the viewport`, async ({ page }) => {
      await page.goto(target.path);

      await expectFullyVisible(footer(page), `${target.name} site footer`);
      await expect(footer(page)).toContainText(profile.name);
      await expect(footer(page)).toContainText(String(new Date().getFullYear()));

      const box = (await footer(page).boundingBox())!;
      const viewportHeight = page.viewportSize()!.height;
      expect(
        box.y + box.height,
        `${target.name}: footer should sit against the bottom of the viewport`,
      ).toBeCloseTo(viewportHeight, 0);
    });

    test(`${target.name}: the frame stays put while the content scrolls`, async ({ page }) => {
      await page.goto(target.path);

      const headerBefore = (await header(page).boundingBox())!;
      const footerBefore = (await footer(page).boundingBox())!;

      await scrollToBottom(page);

      const scrolled = await page.evaluate(() => window.scrollY);
      expect(scrolled, `${target.name}: the page should actually have scrolled`).toBeGreaterThan(0);

      const headerAfter = (await header(page).boundingBox())!;
      const footerAfter = (await footer(page).boundingBox())!;

      expect(headerAfter.y, `${target.name}: header must not move`).toBeCloseTo(headerBefore.y, 0);
      expect(footerAfter.y, `${target.name}: footer must not move`).toBeCloseTo(footerBefore.y, 0);

      await expectFullyVisible(footer(page), `${target.name} footer after scrolling`);
    });

    test(`${target.name}: no content is left trapped under the footer`, async ({ page }) => {
      await page.goto(target.path);
      await scrollToBottom(page);

      // At the very bottom of the page - where the user can scroll no further -
      // nothing readable may still be sitting behind the fixed footer.
      const trapped = await page.evaluate(() => {
        const footerTop = document.querySelector("footer")!.getBoundingClientRect().top;
        const viewportHeight = window.innerHeight;

        return [...document.querySelectorAll("main p, main h1, main h2, main h3, main li, main code")]
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height > 0)
          .filter(({ r }) => r.bottom > 0 && r.top < viewportHeight) // on screen now
          .filter(({ r }) => r.bottom > footerTop + 2) // overlapping the footer
          .map(
            ({ el, r }) =>
              `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 40)}" bottom=${Math.round(r.bottom)}`,
          );
      });

      expect(trapped, `${target.name}: content hidden behind the fixed footer`).toEqual([]);
    });
  }

  test("is hidden on the admin area, along with the rest of the site chrome", async ({ page }) => {
    await page.goto("/admin");
    await expect(footer(page)).toHaveCount(0);
    await expect(header(page)).toHaveCount(0);
  });

  test("the floating chat button sits clear of the footer", async ({ page }) => {
    await page.goto("/");

    const chat = (await page.getByRole("button", { name: "Open chat" }).boundingBox())!;
    const footerBox = (await footer(page).boundingBox())!;

    expect(chat.y + chat.height, "the chat button should not overlap the fixed footer").toBeLessThanOrEqual(
      footerBox.y,
    );
  });

  test.describe("on mobile", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("stays pinned and leaves the content reachable", async ({ page }) => {
      await page.goto("/blog");

      await expectFullyVisible(footer(page), "site footer on mobile");
      await scrollToBottom(page);

      const box = (await footer(page).boundingBox())!;
      expect(box.y + box.height, "footer should stay against the viewport bottom").toBeCloseTo(844, 0);

      // The chat button must clear it here too, where space is tightest.
      const chat = (await page.getByRole("button", { name: "Open chat" }).boundingBox())!;
      expect(chat.y + chat.height, "chat button should clear the footer on mobile").toBeLessThanOrEqual(
        box.y,
      );
    });
  });
});
