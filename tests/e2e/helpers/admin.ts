import { expect, type Page } from "@playwright/test";

/** Must match `ADMIN_PASSWORD` in the webServer env in playwright.config.ts. */
export const ADMIN_PASSWORD = "playwright-e2e-password";

/**
 * Signs in and waits for the dashboard.
 *
 * Idempotent: the session cookie outlives `page.goto`, so tests that navigate
 * to a public page and come back are already authenticated. Calling this again
 * in that state is a no-op rather than a hang waiting for a login form that
 * isn't rendered.
 */
export async function login(page: Page, password: string = ADMIN_PASSWORD): Promise<void> {
  await page.goto("/admin");

  const signIn = page.getByRole("button", { name: "Sign in" });
  if (await signIn.isVisible().catch(() => false)) {
    await page.getByLabel("Password", { exact: true }).fill(password);
    await signIn.click();
  }

  await expect(page.getByRole("button", { name: "Blog posts" })).toBeVisible();
}

export async function logout(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
}

export async function openTab(page: Page, tab: "Blog posts" | "GitHub repos" | "Password"): Promise<void> {
  await page.getByRole("button", { name: tab }).click();
}

export type NewPost = {
  title: string;
  description?: string;
  body?: string;
  tags?: string;
  publishedAt?: string;
  readingMinutes?: string;
};

/**
 * Fills and submits the blog post form. Assumes the Blog posts tab is open and
 * the form is in "new post" state.
 */
export async function createPost(page: Page, post: NewPost): Promise<void> {
  await page.getByLabel("Title", { exact: true }).fill(post.title);
  if (post.description) await page.getByLabel("Description", { exact: true }).fill(post.description);
  if (post.body) await page.getByLabel("Body", { exact: true }).fill(post.body);
  if (post.tags) await page.getByLabel(/^Tags/).fill(post.tags);
  if (post.publishedAt) await page.getByLabel(/^Published/).fill(post.publishedAt);
  if (post.readingMinutes) await page.getByLabel("Reading minutes").fill(post.readingMinutes);

  await page.getByRole("button", { name: "Create post" }).click();
  // The list is re-fetched from the server after a successful write.
  await expect(page.getByRole("button", { name: `Edit ${post.title}` })).toBeVisible();
}

/** Deletes a blog post by title and waits for it to leave the list. */
export async function deletePost(page: Page, title: string): Promise<void> {
  await page.getByRole("button", { name: `Delete ${title}` }).click();
  await expect(page.getByRole("button", { name: `Delete ${title}` })).toHaveCount(0);
}

/** Deletes a GitHub project by title and waits for it to leave the list. */
export async function deleteProject(page: Page, title: string): Promise<void> {
  await page.getByRole("button", { name: `Delete ${title}` }).click();
  await expect(page.getByRole("button", { name: `Delete ${title}` })).toHaveCount(0);
}
