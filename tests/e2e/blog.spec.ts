import { expect, test } from "@playwright/test";
import { blogPostSeed } from "@/data/blogPosts";
import { expectFullyVisible, expectVisibleAfterScroll } from "./helpers/visibility";

/** Posts are shown newest first, which is what the sidebar order should match. */
const postsNewestFirst = [...blogPostSeed].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

test.describe("Blog page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/blog");
  });

  test("renders the heading and intro", async ({ page }) => {
    await expectFullyVisible(page.locator("main"), "blog page content");
    await expect(page.getByRole("heading", { name: "Blog", exact: true })).toBeVisible();
    await expect(page.locator("main")).toContainText("Writing");
  });

  test("shows every seeded post with all its fields", async ({ page }) => {
    await expect(page.locator("article")).toHaveCount(blogPostSeed.length);

    for (const post of blogPostSeed) {
      const card = page.locator(`#${post.slug}`);
      await expectVisibleAfterScroll(card, `post "${post.title}"`);

      await expect(card, `title of "${post.slug}"`).toContainText(post.title);
      await expect(card, `description of "${post.slug}"`).toContainText(post.description);
      await expect(card, `body of "${post.slug}"`).toContainText(post.body);
      await expect(card, `reading time of "${post.slug}"`).toContainText(`${post.readingMinutes} min read`);

      for (const tag of post.tags) {
        await expect(card, `tag "${tag}"`).toContainText(tag);
      }
    }
  });

  test("cover images load and are not broken", async ({ page }) => {
    for (const post of postsNewestFirst) {
      // `img` element specifically - lucide icons also expose role="img".
      const image = page.locator(`#${post.slug} img`);
      await image.scrollIntoViewIfNeeded();
      await expectFullyVisible(image, `cover image for "${post.title}"`);

      await expect(image, `alt text for "${post.title}"`).toHaveAttribute("alt", post.coverAlt);

      // naturalWidth is 0 when the browser failed to decode the image.
      await expect
        .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth), {
          message: `cover image for "${post.title}" should actually load`,
        })
        .toBeGreaterThan(0);
    }
  });

  test("posts are ordered newest first", async ({ page }) => {
    const titles = await page.locator("article h2").allInnerTexts();
    expect(titles).toEqual(postsNewestFirst.map((p) => p.title));
  });

  test("publish dates are formatted, not raw ISO strings", async ({ page }) => {
    const newest = postsNewestFirst[0]!;
    const card = page.locator(`#${newest.slug}`);
    // e.g. "1 August 2026" rather than "2026-08-01".
    await expect(card).not.toContainText(newest.publishedAt);
    await expect(card).toContainText(new Date(`${newest.publishedAt}T00:00:00Z`).getUTCFullYear().toString());
  });
});

test.describe("Blog sidebar", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/blog");
  });

  test("lists every post and reports the count", async ({ page }) => {
    const sidebar = page.locator("aside");
    await expect(sidebar).toBeVisible();
    await expect(sidebar).toContainText(`${blogPostSeed.length} posts`);

    for (const post of blogPostSeed) {
      await expect(
        sidebar.getByRole("button", { name: post.title, exact: true }),
        `sidebar entry for "${post.title}"`,
      ).toBeVisible();
    }
  });

  test("clicking an entry scrolls that post into view, clear of the fixed bars", async ({ page }) => {
    const target = postsNewestFirst[3]!;
    await page.locator("aside").getByRole("button", { name: target.title, exact: true }).click();

    const card = page.locator(`#${target.slug}`);
    await expect
      .poll(
        () =>
          card.evaluate((el) => {
            const r = el.getBoundingClientRect();
            // scroll-mt keeps the card below the fixed top bar (h-12 = 48px).
            return r.top >= 40 && r.top < window.innerHeight;
          }),
        { message: `"${target.title}" should be scrolled below the fixed header` },
      )
      .toBe(true);

    await expectFullyVisible(card, `post "${target.title}" after sidebar navigation`);
  });

  test("highlights the post currently in view", async ({ page }) => {
    const target = postsNewestFirst[2]!;
    const sidebar = page.locator("aside");

    await sidebar.getByRole("button", { name: target.title, exact: true }).click();
    await expect(
      sidebar.getByRole("button", { name: target.title, exact: true }),
      `"${target.title}" should become the active sidebar entry`,
    ).toHaveAttribute("aria-current", "true");

    await expect(sidebar.locator("button[aria-current]")).toHaveCount(1);
  });
});
