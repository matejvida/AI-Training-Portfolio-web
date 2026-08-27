import { expect, test } from "@playwright/test";
import { blogPostSeed } from "@/data/blogPosts";
import { ADMIN_PASSWORD, login, openTab } from "./helpers/admin";

/**
 * Security behaviour of the admin area.
 *
 * This file runs in its own Playwright project, after everything else, because
 * the rate-limit test deliberately locks the login for the remainder of the
 * server process's life - the throttle is in-memory and only resets on
 * restart. Anything needing a working login must run before it.
 */

test.describe("Admin authorization is enforced on the server", () => {
  /**
   * The important one. Server actions are network endpoints: a signed-out
   * caller must be refused even with the admin UI fully rendered in front of
   * them. This simulates an expired or stolen-then-revoked session by dropping
   * the cookie while leaving the page open, then pressing Delete.
   */
  test("a destructive action is refused once the session is gone", async ({ page, context }) => {
    await login(page);
    await openTab(page, "Blog posts");

    const victim = blogPostSeed[0]!;
    await expect(page.getByRole("button", { name: `Delete ${victim.title}` })).toBeVisible();

    // Session gone, UI still on screen.
    await context.clearCookies();
    await page.getByRole("button", { name: `Delete ${victim.title}` }).click();

    await expect(page.getByText("Not signed in."), "server should refuse the action").toBeVisible();

    // And the data must be untouched.
    await page.goto("/blog");
    await expect(page.locator(`#${victim.slug}`), "post must still exist").toHaveCount(1);
    await expect(page.locator("article")).toHaveCount(blogPostSeed.length);
  });

  test("a write action is refused once the session is gone", async ({ page, context }) => {
    await login(page);
    await openTab(page, "Blog posts");

    await page.getByLabel("Title", { exact: true }).fill("Unauthorized Post");
    await page.getByLabel(/^Published/).fill("2026-10-01");

    await context.clearCookies();
    await page.getByRole("button", { name: "Create post" }).click();

    await expect(page.getByText("Not signed in.")).toBeVisible();

    await page.goto("/blog");
    await expect(page.locator("#unauthorized-post"), "post must not be created").toHaveCount(0);
  });

  test("the GitHub import is refused once the session is gone", async ({ page, context }) => {
    await login(page);
    await openTab(page, "GitHub repos");

    await page.getByLabel("Public repository URL").fill("https://github.com/vercel/swr");
    await context.clearCookies();
    await page.getByRole("button", { name: "Fetch" }).click();

    await expect(page.getByText("Not signed in.")).toBeVisible();
  });
});

/**
 * Runs last within this file: after it, the login is locked for this server
 * process, so no later test can sign in.
 */
test.describe("Login throttling", () => {
  test("locks out after repeated failures, and refuses the correct password too", async ({ page }) => {
    await page.goto("/admin");

    const field = page.getByLabel("Password", { exact: true });
    const submit = page.getByRole("button", { name: "Sign in" });

    let lockedOutAfter: number | null = null;
    for (let attempt = 1; attempt <= 12; attempt++) {
      await field.fill(`wrong-guess-${attempt}`);
      await submit.click();

      if (
        await page
          .getByText(/Too many failed attempts/)
          .isVisible()
          .catch(() => false)
      ) {
        lockedOutAfter = attempt;
        break;
      }
      await expect(page.getByText("Incorrect password.")).toBeVisible();
    }

    expect(lockedOutAfter, "brute-force attempts should be throttled").not.toBeNull();
    expect(lockedOutAfter!, "lockout should happen within a handful of attempts").toBeLessThanOrEqual(10);

    // The lockout is not bypassed by then supplying the right password.
    await field.fill(ADMIN_PASSWORD);
    await submit.click();
    await expect(page.getByText(/Too many failed attempts/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Blog posts" })).toHaveCount(0);
  });
});
