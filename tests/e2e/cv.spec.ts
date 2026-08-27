import { expect, test } from "@playwright/test";
import { profile } from "@/data/profile";
import { certifications, education, experience } from "@/data/experience";
import { projects } from "@/data/projects";
import { deliverables, skillGroups, valueProps } from "@/data/skills";
import { sections } from "@/lib/sections";
import { expectFullyVisible, expectNoOverlap, expectVisibleAfterScroll } from "./helpers/visibility";

/**
 * The CV page (`/`). Assertions are driven by the same `data/*.ts` the page
 * renders from, so adding a job or a skill extends the coverage automatically
 * instead of silently going untested.
 */
test.describe("CV page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("hero renders identity, tagline and availability", async ({ page }) => {
    const hero = page.locator("#about");
    await expectFullyVisible(hero, "hero section");

    await expect(page.getByRole("heading", { level: 1 })).toContainText(profile.name);
    await expect(hero).toContainText(profile.title);
    await expect(hero).toContainText(profile.tagline);
    await expect(hero).toContainText(profile.location);

    // The three availability badges the CV is explicitly meant to advertise.
    await expect(hero).toContainText(profile.availability.commitment);
    await expect(hero).toContainText(profile.availability.workStyle);
    await expect(hero).toContainText(profile.availability.onSite);

    for (const paragraph of profile.bio) {
      await expect(hero).toContainText(paragraph);
    }
  });

  test("availability badges are not covered by the floating chat button", async ({ page }) => {
    // Regression guard: the chat button used to sit on top of these badges.
    const chatButton = page.getByRole("button", { name: "Open chat" });
    await expect(chatButton).toBeVisible();

    const badges = page.locator("#about span").filter({ hasText: profile.availability.workStyle });
    await expectNoOverlap(badges.first(), chatButton, "availability badge vs chat button");
  });

  test("every career entry, school and certification is present", async ({ page }) => {
    const career = page.locator("#career");
    await expectVisibleAfterScroll(career, "career section");

    for (const entry of experience) {
      await expect(career, `role "${entry.role}"`).toContainText(entry.role);
      await expect(career, `company "${entry.company}"`).toContainText(entry.company);
      await expect(career, `period "${entry.period}"`).toContainText(entry.period);
      for (const line of entry.description) {
        await expect(career).toContainText(line);
      }
    }

    for (const entry of education) {
      await expect(career, `education "${entry.title}"`).toContainText(entry.title);
      await expect(career).toContainText(entry.institution);
    }

    for (const cert of certifications) {
      await expect(career, `certification "${cert.title}"`).toContainText(cert.title);
      await expect(career).toContainText(cert.issuer);
    }
  });

  test("every notable project is listed with its role and scale", async ({ page }) => {
    const section = page.locator("#projects");
    await expectVisibleAfterScroll(section, "projects section");

    for (const project of projects) {
      await expect(section, `project "${project.name}"`).toContainText(project.name);
      await expect(section).toContainText(project.summary);
      await expect(section).toContainText(project.role);
      await expect(section).toContainText(project.scale);
      for (const tag of project.tags) {
        await expect(section).toContainText(tag);
      }
    }
  });

  test("project links point at the right places and open safely", async ({ page }) => {
    const section = page.locator("#projects");
    await section.scrollIntoViewIfNeeded();

    for (const project of projects.filter((p) => p.link)) {
      const link = page.getByRole("link", { name: `Visit ${project.name}` });
      await expect(link, `link for "${project.name}"`).toHaveAttribute("href", project.link!);
      await expect(link).toHaveAttribute("target", "_blank");
      // Prevents the opened tab from getting a handle on this window.
      await expect(link).toHaveAttribute("rel", /noopener/);
    }
  });

  test("every skill group and skill is rendered", async ({ page }) => {
    const section = page.locator("#skills");
    await expectVisibleAfterScroll(section, "skills section");

    for (const group of skillGroups) {
      await expect(section, `group "${group.category}"`).toContainText(group.category);
      for (const item of group.items) {
        await expect(section, `skill "${item}"`).toContainText(item);
      }
    }
  });

  test("value proposition and deliverables are complete", async ({ page }) => {
    const section = page.locator("#value");
    await expectVisibleAfterScroll(section, "value section");

    for (const prop of valueProps) {
      await expect(section, `value prop "${prop.title}"`).toContainText(prop.title);
      await expect(section).toContainText(prop.detail);
    }
    for (const item of deliverables) {
      await expect(section, `deliverable "${item}"`).toContainText(item);
    }

    // Availability restated as cards in this section.
    await expect(section).toContainText(profile.availability.commitment);
    await expect(section).toContainText(profile.availability.workStyle);
    await expect(section).toContainText(profile.availability.onSite);
  });

  test("contact details are correct and actionable", async ({ page }) => {
    const section = page.locator("#contact");
    await expectVisibleAfterScroll(section, "contact section");

    await expect(section.getByRole("link", { name: profile.email })).toHaveAttribute(
      "href",
      `mailto:${profile.email}`,
    );
    await expect(section.getByRole("link", { name: profile.phone })).toHaveAttribute(
      "href",
      `tel:${profile.phone.replace(/\s+/g, "")}`,
    );
    await expect(section.getByRole("link", { name: /linkedin\.com/ })).toHaveAttribute(
      "href",
      profile.linkedin,
    );
    await expect(section).toContainText(profile.location);
  });

  test("all sections declared in lib/sections.ts exist and become visible", async ({ page }) => {
    for (const section of sections) {
      await expectVisibleAfterScroll(page.locator(`#${section.id}`), `section #${section.id}`);
    }
  });
});

test.describe("CV sidebar", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("lists every section and scrolls to it when clicked", async ({ page }) => {
    const sidebar = page.locator("aside");
    await expect(sidebar).toBeVisible();

    for (const section of sections) {
      const button = sidebar.getByRole("button", { name: section.label, exact: true });
      await expect(button, `sidebar item "${section.label}"`).toBeVisible();
    }

    // Clicking scrolls the matching section into view.
    await sidebar.getByRole("button", { name: "Skills", exact: true }).click();
    await expect
      .poll(
        async () =>
          page.locator("#skills").evaluate((el) => {
            const r = el.getBoundingClientRect();
            return r.top < window.innerHeight && r.bottom > 0;
          }),
        { message: "#skills should be scrolled into view" },
      )
      .toBe(true);
  });

  test("highlights the section currently in view", async ({ page }) => {
    const sidebar = page.locator("aside");

    // Scroll-spy marks the in-view section with aria-current.
    await sidebar.getByRole("button", { name: "Skills", exact: true }).click();
    await expect(sidebar.getByRole("button", { name: "Skills", exact: true })).toHaveAttribute(
      "aria-current",
      "true",
    );

    // ...and moves the marker when a different section comes into view.
    await sidebar.getByRole("button", { name: "Career", exact: true }).click();
    await expect(sidebar.getByRole("button", { name: "Career", exact: true })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(sidebar.getByRole("button", { name: "Skills", exact: true })).not.toHaveAttribute(
      "aria-current",
      "true",
    );

    // Exactly one item is ever marked current.
    await expect(sidebar.locator("button[aria-current]")).toHaveCount(1);
  });

  test("footer exposes email, LinkedIn and the admin entry point", async ({ page }) => {
    const sidebar = page.locator("aside");

    await expect(sidebar.getByRole("link", { name: "Email" })).toHaveAttribute(
      "href",
      `mailto:${profile.email}`,
    );
    await expect(sidebar.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", profile.linkedin);
    await expect(sidebar.getByRole("link", { name: "Admin" })).toHaveAttribute("href", "/admin");
  });
});
