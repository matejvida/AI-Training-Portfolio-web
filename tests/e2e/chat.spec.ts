import { expect, test } from "@playwright/test";
import { profile } from "@/data/profile";
import { expectFullyVisible } from "./helpers/visibility";

/**
 * The floating chat widget.
 *
 * The test server runs with `ANTHROPIC_API_KEY` blank on purpose, so the
 * assistant takes its deterministic "not configured" path. That keeps the
 * suite free of billed API calls and of assertions on model output, while
 * still exercising the full round trip: widget -> API route -> rendered reply.
 */
test.describe("Chat widget", () => {
  test("is available on every page", async ({ page }) => {
    for (const path of ["/", "/projects", "/blog"]) {
      await page.goto(path);
      await expectFullyVisible(page.getByRole("button", { name: "Open chat" }), `chat button on ${path}`);
    }
  });

  test("opens, greets, and closes", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open chat" }).click();

    // Scoped to the dialog: the CV page's contact form also has a
    // "Send message" button, and the floating button doubles as a close button.
    const panel = page.getByRole("dialog", { name: `Ask about ${profile.name}` });
    await expectFullyVisible(panel, "chat panel");
    await expect(panel.getByText(/I'm an AI assistant trained on/)).toBeVisible();
    await expect(panel.getByPlaceholder("e.g. What has he shipped?")).toBeVisible();

    await panel.getByRole("button", { name: "Close chat" }).click();
    await expect(panel).toHaveCount(0);
  });

  test("send is disabled until something is typed", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open chat" }).click();
    const panel = page.getByRole("dialog");

    const send = panel.getByRole("button", { name: "Send message" });
    await expect(send).toBeDisabled();

    await panel.getByPlaceholder("e.g. What has he shipped?").fill("What has he built?");
    await expect(send).toBeEnabled();
  });

  test("shows the question and a reply after sending", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open chat" }).click();
    const panel = page.getByRole("dialog");

    const question = "What is his experience?";
    await panel.getByPlaceholder("e.g. What has he shipped?").fill(question);
    await panel.getByRole("button", { name: "Send message" }).click();

    // The question is echoed into the transcript.
    await expect(panel.getByText(question)).toBeVisible();

    // With no API key configured, the widget degrades gracefully rather than
    // erroring or hanging.
    await expect(panel.getByText(/isn't configured yet/)).toBeVisible({ timeout: 15_000 });

    // The input clears, ready for the next question.
    await expect(panel.getByPlaceholder("e.g. What has he shipped?")).toHaveValue("");
  });

  test("the API rejects a malformed request", async ({ request }) => {
    const empty = await request.post("/api/chat", { data: { messages: [] } });
    expect(empty.status(), "empty history should be rejected").toBe(400);

    const wrongShape = await request.post("/api/chat", { data: { messages: [{ role: "bogus" }] } });
    expect(wrongShape.status(), "invalid role should be rejected").toBe(400);

    const notEndingInUser = await request.post("/api/chat", {
      data: { messages: [{ role: "assistant", content: "hi" }] },
    });
    expect(notEndingInUser.status(), "history must end with a user turn").toBe(400);
  });

  test("the API reports missing configuration rather than failing", async ({ request }) => {
    const response = await request.post("/api/chat", {
      data: { messages: [{ role: "user", content: "hello" }] },
    });
    expect(response.status()).toBe(503);
    expect((await response.json()).error).toMatch(/isn't configured/);
  });
});

test.describe("Contact form API", () => {
  test("accepts a valid submission", async ({ request }) => {
    const response = await request.post("/api/contact", {
      data: { name: "E2E Tester", email: "e2e@example.com", message: "Hello from the test suite." },
    });
    expect(response.status()).toBe(200);
    expect((await response.json()).ok).toBe(true);
  });

  test("rejects missing or invalid fields", async ({ request }) => {
    const cases: [Record<string, unknown>, string][] = [
      [{ email: "e2e@example.com", message: "hi" }, "missing name"],
      [{ name: "E2E", message: "hi" }, "missing email"],
      [{ name: "E2E", email: "not-an-email", message: "hi" }, "malformed email"],
      [{ name: "E2E", email: "e2e@example.com" }, "missing message"],
    ];

    for (const [data, label] of cases) {
      const response = await request.post("/api/contact", { data });
      expect(response.status(), `${label} should be rejected`).toBe(400);
    }
  });
});

test.describe("Contact form UI", () => {
  test("submits successfully and confirms", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#contact");
    await section.scrollIntoViewIfNeeded();

    await section.getByLabel("Name").fill("E2E Tester");
    await section.getByLabel("Email").fill("e2e@example.com");
    await section.getByLabel("Message").fill("Hello from the end-to-end suite.");
    await section.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText(/Thanks for reaching out/)).toBeVisible({ timeout: 15_000 });

    // Fields reset after a successful send.
    await expect(section.getByLabel("Name")).toHaveValue("");
  });
});
