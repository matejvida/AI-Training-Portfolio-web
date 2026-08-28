import { expect, test } from "@playwright/test";
import { ADMIN_PASSWORD, login, logout } from "./helpers/admin";
import { expectFullyVisible } from "./helpers/visibility";

test.describe("Admin authentication", () => {
  test("shows a login form, not content, when signed out", async ({ page }) => {
    await page.goto("/admin");

    await expectFullyVisible(page.locator("main"), "admin login page");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Blog posts" })).toHaveCount(0);
  });

  test("does not leak any content into the signed-out page", async ({ page }) => {
    // The gate must run before content is loaded, so post and project data
    // never reaches the browser for an unauthenticated visitor.
    const response = await page.goto("/admin");
    const html = (await response!.text()).toLowerCase();

    expect(html, "post titles must not appear in the signed-out payload").not.toContain("placeholder post");
    expect(html, "project titles must not appear in the signed-out payload").not.toContain(
      "placeholder project",
    );
  });

  test("is excluded from search engines", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("rejects a wrong password without signing in", async ({ page }) => {
    await page.goto("/admin");
    await page.getByLabel("Password", { exact: true }).fill("definitely-not-the-password");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByText("Incorrect password.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Blog posts" })).toHaveCount(0);
  });

  test("rejects an empty password", async ({ page }) => {
    await page.goto("/admin");
    // The field is `required`, so the browser blocks submission entirely.
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("button", { name: "Blog posts" })).toHaveCount(0);
  });

  test("signs in with the correct password and shows all admin tabs", async ({ page }) => {
    await login(page);

    for (const tab of ["Blog posts", "GitHub repos", "Password"]) {
      await expect(page.getByRole("button", { name: tab })).toBeVisible();
    }
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  });

  test("the signed-out screen offers a way back to the site", async ({ page }) => {
    await page.goto("/admin");

    const back = page.getByRole("link", { name: /Return to the main page/ });
    await expect(back).toBeVisible();
    await expect(back).toHaveAttribute("href", "/");
  });

  test("the dashboard offers a way back to the site", async ({ page }) => {
    await login(page);

    // The global top nav is hidden here, so the dashboard needs its own link.
    const back = page.getByRole("link", { name: "Main page" });
    await expect(back).toBeVisible();
    await expect(back).toHaveAttribute("href", "/");

    await back.click();
    await expect(page).toHaveURL("/");
  });

  test("issues a hardened, non-readable session cookie", async ({ page, context }) => {
    await login(page);

    const cookie = (await context.cookies()).find((c) => c.name === "admin_session");
    expect(cookie, "a session cookie should be set").toBeDefined();
    expect(cookie!.httpOnly, "session cookie must be httpOnly").toBe(true);
    expect(cookie!.sameSite, "session cookie should be SameSite=Lax").toBe("Lax");
    expect(cookie!.value.length, "session token should be long and random").toBeGreaterThanOrEqual(32);

    // httpOnly means page scripts cannot read it.
    const readable = await page.evaluate(() => document.cookie.includes("admin_session"));
    expect(readable, "session cookie must not be visible to JavaScript").toBe(false);
  });

  test("the session survives a reload and navigating away and back", async ({ page }) => {
    await login(page);

    await page.reload();
    await expect(page.getByRole("button", { name: "Blog posts" })).toBeVisible();

    await page.goto("/blog");
    await page.goto("/admin");
    await expect(page.getByRole("button", { name: "Blog posts" })).toBeVisible();
  });

  test("signing out locks the admin area again", async ({ page }) => {
    await login(page);
    await logout(page);

    await page.goto("/admin");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Blog posts" })).toHaveCount(0);
  });

  test("a tampered session cookie does not grant access", async ({ page, context }) => {
    await login(page);

    const cookie = (await context.cookies()).find((c) => c.name === "admin_session")!;
    await context.clearCookies();
    await context.addCookies([{ ...cookie, value: "f".repeat(cookie.value.length) }]);

    await page.goto("/admin");
    await expect(
      page.getByRole("button", { name: "Sign in" }),
      "a forged token must not be accepted",
    ).toBeVisible();
  });
});

test.describe("Admin password change", () => {
  test("rejects a wrong current password and a too-short new one", async ({ page }) => {
    await login(page);
    await page.getByRole("button", { name: "Password" }).click();

    await page.getByLabel("Current password").fill("wrong-current-password");
    await page.getByLabel(/^New password/).fill("a-long-enough-password");
    await page.getByRole("button", { name: "Update password" }).click();
    await expect(page.getByText("Current password is incorrect.")).toBeVisible();

    await page.getByLabel("Current password").fill(ADMIN_PASSWORD);
    await page.getByLabel(/^New password/).fill("short");
    await page.getByRole("button", { name: "Update password" }).click();
    await expect(page.getByText(/at least 10 characters/)).toBeVisible();
  });

  test("changes the password, and the old one stops working", async ({ page }) => {
    const rotated = "rotated-e2e-password";

    await login(page);
    await page.getByRole("button", { name: "Password" }).click();
    await page.getByLabel("Current password").fill(ADMIN_PASSWORD);
    await page.getByLabel(/^New password/).fill(rotated);
    await page.getByRole("button", { name: "Update password" }).click();
    await expect(page.getByText("Password updated.")).toBeVisible();

    await logout(page);

    // Old password is refused.
    await page.getByLabel("Password", { exact: true }).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Incorrect password.")).toBeVisible();

    // New password works.
    await page.getByLabel("Password", { exact: true }).fill(rotated);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("button", { name: "Blog posts" })).toBeVisible();

    // Restore, so the rest of the suite can use the standard password.
    await page.getByRole("button", { name: "Password" }).click();
    await page.getByLabel("Current password").fill(rotated);
    await page.getByLabel(/^New password/).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Update password" }).click();
    await expect(page.getByText("Password updated.")).toBeVisible();
  });
});
