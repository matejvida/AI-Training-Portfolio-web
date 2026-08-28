import { expect, test } from "@playwright/test";
import { githubProjectSeed } from "@/data/githubProjects";
import { expectFullyVisible, expectVisibleAfterScroll } from "./helpers/visibility";

/**
 * The GitHub projects page (`/projects`).
 *
 * Content comes from the database, which the test run seeds from
 * `githubProjectSeed`, so the seed data is the expected data here.
 */
test.describe("GitHub projects page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/projects");
  });

  test("renders the page heading and intro", async ({ page }) => {
    await expectFullyVisible(page.locator("main"), "projects page content");
    await expect(page.getByRole("heading", { name: "GitHub Projects" })).toBeVisible();
    await expect(page.locator("main")).toContainText("Open Source");
  });

  test("shows every seeded repository with all its fields", async ({ page }) => {
    const cards = page.locator("article");
    await expect(cards).toHaveCount(githubProjectSeed.length);

    for (const project of githubProjectSeed) {
      const card = page.locator("article").filter({ hasText: project.title });
      await expectVisibleAfterScroll(card, `card "${project.title}"`);

      await expect(card, `description of "${project.title}"`).toContainText(project.description);
      await expect(card, `why-built of "${project.title}"`).toContainText(project.whyBuilt);
      await expect(card, `clone command of "${project.title}"`).toContainText(project.cloneCommand);

      for (const tech of project.techStack) {
        await expect(card, `tech tag "${tech}"`).toContainText(tech);
      }
    }
  });

  test("each repository links to GitHub in a new tab", async ({ page }) => {
    for (const project of githubProjectSeed) {
      const link = page.getByRole("link", { name: `Open ${project.title} on GitHub` });
      await expect(link, `link for "${project.title}"`).toHaveAttribute("href", project.githubUrl);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
    }
  });

  test("the clone command can be copied to the clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    const project = githubProjectSeed[0]!;
    const card = page.locator("article").filter({ hasText: project.title });
    await card.scrollIntoViewIfNeeded();
    await card.getByRole("button", { name: "Copy clone command" }).click();

    // The button swaps to a confirmation tick on success.
    await expect(card.locator("svg.lucide-check")).toBeVisible();

    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard, "clipboard should hold the clone command").toBe(project.cloneCommand);
  });
});

test.describe("GitHub projects sidebar", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/projects");
  });

  test("lists every repository and reports the count", async ({ page }) => {
    const sidebar = page.locator("aside");
    await expect(sidebar).toBeVisible();
    await expect(sidebar).toContainText(`${githubProjectSeed.length} repositories`);

    for (const project of githubProjectSeed) {
      await expect(
        sidebar.getByRole("button", { name: project.title, exact: true }),
        `sidebar entry for "${project.title}"`,
      ).toBeVisible();
    }
  });

  test("clicking an entry scrolls that repository into view, clear of the fixed bar", async ({ page }) => {
    const target = githubProjectSeed[3]!;
    await page.locator("aside").getByRole("button", { name: target.title, exact: true }).click();

    const card = page.locator(`#${target.slug}`);
    await expect
      .poll(
        () =>
          card.evaluate((el) => {
            const r = el.getBoundingClientRect();
            // scroll-mt keeps the card below the fixed h-12 top bar.
            return r.top >= 40 && r.top < window.innerHeight;
          }),
        { message: `"${target.title}" should be scrolled below the fixed header` },
      )
      .toBe(true);

    await expectFullyVisible(card, `repository "${target.title}" after sidebar navigation`);
  });

  test("highlights the repository currently in view", async ({ page }) => {
    const target = githubProjectSeed[2]!;
    const sidebar = page.locator("aside");

    await sidebar.getByRole("button", { name: target.title, exact: true }).click();
    await expect(
      sidebar.getByRole("button", { name: target.title, exact: true }),
      `"${target.title}" should become the active sidebar entry`,
    ).toHaveAttribute("aria-current", "true");

    await expect(sidebar.locator("button[aria-current]")).toHaveCount(1);
  });
});
