import { expect, test } from "@playwright/test";
import { githubProjectSeed } from "@/data/githubProjects";
import { deleteProject, login, openTab } from "./helpers/admin";
import { expectVisibleAfterScroll } from "./helpers/visibility";

test.describe("Admin - GitHub projects", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await openTab(page, "GitHub repos");
  });

  test("lists every existing project", async ({ page }) => {
    await expect(page.getByText(`Projects (${githubProjectSeed.length})`)).toBeVisible();
    for (const project of githubProjectSeed) {
      await expect(page.getByRole("button", { name: `Edit ${project.title}` })).toBeVisible();
    }
  });

  test("adds a project by hand that appears on the public page", async ({ page }) => {
    const title = "E2E Manual Project";

    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("Description", { exact: true }).fill("Added by the end-to-end suite.");
    await page.getByLabel("Why I built it").fill("To prove the manual path works.");
    await page.getByLabel(/^Tech stack/).fill("TypeScript, Playwright");
    await page.getByLabel("GitHub URL").fill("https://github.com/example/e2e-manual");
    await page.getByLabel("Clone command").fill("git clone https://github.com/example/e2e-manual.git");
    await page.getByRole("button", { name: "Add project" }).click();
    await expect(page.getByRole("button", { name: `Edit ${title}` })).toBeVisible();

    await page.goto("/projects");
    const card = page.locator("article").filter({ hasText: title });
    await expectVisibleAfterScroll(card, "manually added project");
    await expect(card).toContainText("Added by the end-to-end suite.");
    await expect(card).toContainText("To prove the manual path works.");
    await expect(card).toContainText("Playwright");
    await expect(card).toContainText("git clone https://github.com/example/e2e-manual.git");

    await login(page);
    await openTab(page, "GitHub repos");
    await deleteProject(page, title);
  });

  test("defaults the clone command from the GitHub URL when left blank", async ({ page }) => {
    const title = "E2E Default Clone";

    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("GitHub URL").fill("https://github.com/example/default-clone");
    await page.getByRole("button", { name: "Add project" }).click();
    await expect(page.getByRole("button", { name: `Edit ${title}` })).toBeVisible();

    await page.goto("/projects");
    await expect(page.locator("article").filter({ hasText: title })).toContainText(
      "git clone https://github.com/example/default-clone.git",
    );

    await login(page);
    await openTab(page, "GitHub repos");
    await deleteProject(page, title);
  });

  test("edits an existing project", async ({ page }) => {
    const original = githubProjectSeed[0]!;
    const newDescription = "Description edited by the E2E suite.";

    await page.getByRole("button", { name: `Edit ${original.title}` }).click();
    await expect(page.getByLabel("Title", { exact: true })).toHaveValue(original.title);
    // Editing a saved project reads as an update, not a new entry.
    await expect(page.getByRole("button", { name: "Update project" })).toBeVisible();

    await page.getByLabel("Description", { exact: true }).fill(newDescription);
    await page.getByRole("button", { name: "Update project" }).click();
    await expect(page.getByRole("button", { name: `Edit ${original.title}` })).toBeVisible();

    await page.goto("/projects");
    await expect(page.locator("article").filter({ hasText: original.title })).toContainText(newDescription);
    await expect(page.locator("article")).toHaveCount(githubProjectSeed.length);

    // Restore.
    await login(page);
    await openTab(page, "GitHub repos");
    await page.getByRole("button", { name: `Edit ${original.title}` }).click();
    await page.getByLabel("Description", { exact: true }).fill(original.description);
    await page.getByRole("button", { name: "Update project" }).click();
    await expect(page.getByRole("button", { name: `Edit ${original.title}` })).toBeVisible();
  });

  test("deletes a project and it disappears from the public page", async ({ page }) => {
    const title = "E2E Doomed Project";
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("GitHub URL").fill("https://github.com/example/doomed");
    await page.getByRole("button", { name: "Add project" }).click();
    await expect(page.getByRole("button", { name: `Edit ${title}` })).toBeVisible();

    await deleteProject(page, title);

    await page.goto("/projects");
    await expect(page.locator("article").filter({ hasText: title })).toHaveCount(0);
    await expect(page.locator("article")).toHaveCount(githubProjectSeed.length);
  });

  test("requires a title and a GitHub URL", async ({ page }) => {
    // Both fields are `required`; submitting empty creates nothing.
    await page.getByRole("button", { name: "Add project" }).click();
    await expect(page.getByText(`Projects (${githubProjectSeed.length})`)).toBeVisible();
  });
});

test.describe("Admin - import from GitHub", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await openTab(page, "GitHub repos");
  });

  test("rejects input that isn't a GitHub repository link", async ({ page }) => {
    // Fails on parsing, before any network call - so this is deterministic.
    await page.getByLabel("Public repository URL").fill("not a repository at all");
    await page.getByRole("button", { name: "Fetch" }).click();

    await expect(page.getByText(/doesn't look like a GitHub repository link/)).toBeVisible();
  });

  test("asks for a link when the field is empty", async ({ page }) => {
    await page.getByRole("button", { name: "Fetch" }).click();
    await expect(page.getByText(/Paste a repository link first/)).toBeVisible();
  });

  /**
   * These call the real GitHub API, so they need network access and are
   * subject to GitHub's unauthenticated rate limit (60/hour). Skip them with
   * `npm run test:offline`.
   *
   * A tag plus `--grep-invert` would not work here: Playwright runs the tests
   * of a dependency project in full regardless of grep, and this project is a
   * dependency of `security`.
   */
  test.describe("live GitHub API", () => {
    test.skip(
      process.env.E2E_SKIP_NETWORK === "1",
      "Skipped by E2E_SKIP_NETWORK - these call the real GitHub API.",
    );

    test("fills the form from a public repository", async ({ page }) => {
      await page.getByLabel("Public repository URL").fill("https://github.com/vercel/swr");
      await page.getByRole("button", { name: "Fetch" }).click();

      await expect(page.getByText(/Loaded\. Review the fields below/)).toBeVisible({ timeout: 20_000 });

      await expect(page.getByLabel("Title", { exact: true })).toHaveValue("Swr");
      await expect(page.getByLabel("Description", { exact: true })).toHaveValue(
        "React Hooks for Data Fetching",
      );
      await expect(page.getByLabel("GitHub URL")).toHaveValue("https://github.com/vercel/swr");
      await expect(page.getByLabel("Clone command")).toHaveValue(
        "git clone https://github.com/vercel/swr.git",
      );
      await expect(page.getByLabel(/^Tech stack/)).toHaveValue(/TypeScript/);

      // GitHub can't know why it was built, so that stays for the author.
      await expect(page.getByLabel("Why I built it")).toHaveValue("");

      // A fresh import is a new project, not an edit.
      await expect(page.getByRole("button", { name: "Add project" })).toBeVisible();
    });

    test("accepts the owner/repo shorthand", async ({ page }) => {
      await page.getByLabel("Public repository URL").fill("sindresorhus/is");
      await page.getByRole("button", { name: "Fetch" }).click();

      await expect(page.getByText(/Loaded\./)).toBeVisible({ timeout: 20_000 });
      await expect(page.getByLabel("GitHub URL")).toHaveValue("https://github.com/sindresorhus/is");
    });

    test("reports a repository that doesn't exist", async ({ page }) => {
      await page
        .getByLabel("Public repository URL")
        .fill("https://github.com/matejvida/definitely-does-not-exist-xyz123");
      await page.getByRole("button", { name: "Fetch" }).click();

      await expect(page.getByText(/not found, or it isn't public/)).toBeVisible({ timeout: 20_000 });
    });

    test("an imported repository can be saved and shows on the public page", async ({ page }) => {
      await page.getByLabel("Public repository URL").fill("https://github.com/vercel/swr");
      await page.getByRole("button", { name: "Fetch" }).click();
      await expect(page.getByText(/Loaded\./)).toBeVisible({ timeout: 20_000 });

      await page.getByLabel("Why I built it").fill("Imported by the E2E suite.");
      await page.getByRole("button", { name: "Add project" }).click();
      await expect(page.getByRole("button", { name: "Edit Swr" })).toBeVisible();

      await page.goto("/projects");
      const card = page.locator("article").filter({ hasText: "Swr" });
      await expectVisibleAfterScroll(card, "imported project card");
      await expect(card).toContainText("React Hooks for Data Fetching");
      await expect(card).toContainText("Imported by the E2E suite.");
      await expect(card).toContainText("git clone https://github.com/vercel/swr.git");

      await login(page);
      await openTab(page, "GitHub repos");
      await deleteProject(page, "Swr");
    });
  });
});
