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

test.describe("The admin area cannot be reached without a session", () => {
  test("a direct URL serves the login form, not the interface", async ({ page }) => {
    // No prior navigation, no cookie - exactly what typing /admin in the bar does.
    const response = await page.goto("/admin");
    expect(response!.status()).toBe(200);

    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Blog posts" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
  });

  test("the server-rendered payload carries no admin content", async ({ request }) => {
    const html = await (await request.get("/admin")).text();
    expect(html.toLowerCase()).not.toContain("placeholder post");
    expect(html.toLowerCase()).not.toContain("placeholder project");
  });

  /**
   * Next prefetches `<Link>` targets, which fetches the route's RSC payload
   * rather than its HTML. That is a separate response from the one above, so
   * it gets its own check.
   */
  test("the RSC payload a prefetch would fetch carries no admin content", async ({ request }) => {
    const payload = await (await request.get("/admin", { headers: { RSC: "1" } })).text();
    expect(payload.toLowerCase()).not.toContain("placeholder post");
    expect(payload.toLowerCase()).not.toContain("placeholder project");
  });

  test("a fabricated session cookie is rejected", async ({ context, page }) => {
    await context.addCookies([
      {
        name: "admin_session",
        value: "f".repeat(64),
        domain: "127.0.0.1",
        path: "/",
      },
    ]);

    await page.goto("/admin");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Blog posts" })).toHaveCount(0);
  });

  test("a real session stops working once signed out", async ({ page, context }) => {
    await login(page);
    const cookie = (await context.cookies()).find((c) => c.name === "admin_session")!;

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();

    // Replaying the old cookie must fail: signing out has to invalidate the
    // session server-side, not just drop it from the browser.
    await context.addCookies([cookie]);
    await page.goto("/admin");

    await expect(
      page.getByRole("button", { name: "Sign in" }),
      "a signed-out session token must not be reusable",
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Blog posts" })).toHaveCount(0);
  });
});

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

    // Match either outcome with one locator and *wait* for it, rather than
    // polling for the lockout message immediately after clicking: the server
    // action is still in flight at that point, so an immediate `isVisible()`
    // reports false and the test then waits for a message that never comes.
    const outcome = page.getByText(/Incorrect password\.|Too many failed attempts/);

    let lockedOutAfter: number | null = null;
    for (let attempt = 1; attempt <= 12; attempt++) {
      await field.fill(`wrong-guess-${attempt}`);
      await submit.click();

      await expect(outcome, `attempt ${attempt} should produce a message`).toBeVisible();
      if (/Too many failed attempts/.test(await outcome.innerText())) {
        lockedOutAfter = attempt;
        break;
      }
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
