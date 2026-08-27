import { expect, test } from "@playwright/test";
import { blogPostSeed } from "@/data/blogPosts";
import { createPost, deletePost, login, openTab } from "./helpers/admin";
import { expectFullyVisible } from "./helpers/visibility";

/**
 * Blog management in the admin area, checked end to end: what the admin does
 * has to show up on the public `/blog` page, since that is the whole point.
 */
test.describe("Admin - blog posts", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await openTab(page, "Blog posts");
  });

  test("lists every existing post", async ({ page }) => {
    await expect(page.getByText(`Posts (${blogPostSeed.length})`)).toBeVisible();
    for (const post of blogPostSeed) {
      await expect(page.getByRole("button", { name: `Edit ${post.title}` })).toBeVisible();
    }
  });

  test("creates a post that appears on the public blog", async ({ page }) => {
    const title = "E2E Created Post";
    const description = "Created by the end-to-end suite.";
    const body = "This post verifies the admin create path all the way to the public page.";

    await createPost(page, {
      title,
      description,
      body,
      tags: "Testing, Automation",
      publishedAt: "2026-09-01",
      readingMinutes: "7",
    });

    await page.goto("/blog");
    const card = page.locator("#e2e-created-post");
    await expectFullyVisible(card, "newly created post");
    await expect(card).toContainText(title);
    await expect(card).toContainText(description);
    await expect(card).toContainText(body);
    await expect(card).toContainText("7 min read");
    await expect(card).toContainText("Testing");
    await expect(card).toContainText("Automation");

    // Newest publish date, so it should sort to the top.
    await expect(page.locator("article h2").first()).toHaveText(title);

    // Clean up so the suite can be re-run.
    await login(page);
    await openTab(page, "Blog posts");
    await deletePost(page, title);
  });

  test("edits an existing post and the change reaches the public blog", async ({ page }) => {
    const original = blogPostSeed[0]!;
    const newTitle = "Edited By E2E";

    await page.getByRole("button", { name: `Edit ${original.title}` }).click();
    // The form loads the post's current values.
    await expect(page.getByLabel("Title", { exact: true })).toHaveValue(original.title);
    await expect(page.getByLabel(/^Tags/)).toHaveValue(original.tags.join(", "));

    await page.getByLabel("Title", { exact: true }).fill(newTitle);
    await page.getByRole("button", { name: "Update post" }).click();
    await expect(page.getByRole("button", { name: `Edit ${newTitle}` })).toBeVisible();

    await page.goto("/blog");
    // Same slug, new title - an update, not a duplicate.
    await expect(page.locator(`#${original.slug}`)).toContainText(newTitle);
    await expect(page.locator("article")).toHaveCount(blogPostSeed.length);

    // Restore the original title.
    await login(page);
    await openTab(page, "Blog posts");
    await page.getByRole("button", { name: `Edit ${newTitle}` }).click();
    await page.getByLabel("Title", { exact: true }).fill(original.title);
    await page.getByRole("button", { name: "Update post" }).click();
    await expect(page.getByRole("button", { name: `Edit ${original.title}` })).toBeVisible();
  });

  test("deletes a post and it disappears from the public blog", async ({ page }) => {
    const title = "E2E Doomed Post";
    await createPost(page, { title, publishedAt: "2026-09-02", readingMinutes: "3" });

    await page.goto("/blog");
    await expect(page.locator("#e2e-doomed-post")).toHaveCount(1);

    await login(page);
    await openTab(page, "Blog posts");
    await deletePost(page, title);

    await page.goto("/blog");
    await expect(page.locator("#e2e-doomed-post")).toHaveCount(0);
    await expect(page.locator("article")).toHaveCount(blogPostSeed.length);
  });

  test("derives a slug from the title when none is given", async ({ page }) => {
    const title = "Slug From Title! (E2E)";
    await createPost(page, { title, publishedAt: "2026-09-03", readingMinutes: "2" });

    await page.goto("/blog");
    // Punctuation collapses to hyphens, trailing separators are trimmed.
    await expect(page.locator("#slug-from-title-e2e")).toHaveCount(1);

    await login(page);
    await openTab(page, "Blog posts");
    await deletePost(page, title);
  });

  test.describe("validation", () => {
    test("rejects a malformed publish date", async ({ page }) => {
      await page.getByLabel("Title", { exact: true }).fill("Bad Date Post");
      await page.getByLabel(/^Published/).fill("01-09-2026");
      await page.getByRole("button", { name: "Create post" }).click();

      await expect(page.getByText(/YYYY-MM-DD/)).toBeVisible();
      await expect(page.getByRole("button", { name: "Edit Bad Date Post" })).toHaveCount(0);
    });

    test("rejects an out-of-range reading time", async ({ page }) => {
      const minutes = page.getByLabel("Reading minutes");
      await expect(minutes).toHaveAttribute("max", "120");

      await page.getByLabel("Title", { exact: true }).fill("Bad Minutes Post");
      await page.getByLabel(/^Published/).fill("2026-09-04");
      await minutes.fill("999");
      await page.getByRole("button", { name: "Create post" }).click();

      // The browser's own `max` constraint blocks submission, so the server
      // action never runs - what matters is that no post is created either way.
      expect(
        await minutes.evaluate((el: HTMLInputElement) => el.validity.valid),
        "999 minutes should fail the input's range constraint",
      ).toBe(false);
      await expect(page.getByRole("button", { name: "Edit Bad Minutes Post" })).toHaveCount(0);
    });

    test("rejects a remote cover image URL", async ({ page }) => {
      await page.getByLabel("Title", { exact: true }).fill("Remote Cover Post");
      await page.getByLabel(/^Published/).fill("2026-09-05");
      await page.getByLabel(/^Cover image/).fill("https://example.com/cover.png");
      await page.getByRole("button", { name: "Create post" }).click();

      await expect(page.getByText(/must be a local path/)).toBeVisible();
      await expect(page.getByRole("button", { name: "Edit Remote Cover Post" })).toHaveCount(0);
    });

    test("requires a title", async ({ page }) => {
      // The field is `required`, so submission is blocked client-side and no
      // post is created.
      await page.getByRole("button", { name: "Create post" }).click();
      await expect(page.getByText(`Posts (${blogPostSeed.length})`)).toBeVisible();
    });
  });
});
