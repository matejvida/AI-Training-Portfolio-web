import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Visibility assertions that understand this site's animations.
 *
 * **Why these exist:** Playwright's `toBeVisible()` only checks that an element
 * has a non-empty bounding box and isn't `display:none` / `visibility:hidden`.
 * An element at `opacity: 0` passes it. This site animates opacity everywhere -
 * page transitions, section entrances, the chat panel - and it has already
 * shipped a bug where every page was left permanently at `opacity: 0` while
 * `toBeVisible()` would have happily passed. So "visible" here means
 * *actually perceivable*: opaque, on-screen, and sized.
 */

/**
 * Opacity as the user perceives it: the element's own opacity multiplied by
 * every ancestor's, since an animated wrapper can hide otherwise-fine content.
 * Returns 0 if anything in the chain is hidden outright.
 */
export async function effectiveOpacity(locator: Locator): Promise<number> {
  return locator.evaluate((el) => {
    let opacity = 1;
    let node: Element | null = el;

    while (node) {
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden") return 0;
      opacity *= Number.parseFloat(style.opacity || "1");
      node = node.parentElement;
    }
    return opacity;
  });
}

/**
 * Asserts an element is on the page, fully opaque once animations have
 * settled, and has real size. Use this instead of `toBeVisible()` for anything
 * that animates in.
 */
export async function expectFullyVisible(locator: Locator, label?: string): Promise<void> {
  const name = label ?? (await describe(locator));

  await expect(locator, `${name}: should be attached and visible`).toBeVisible();

  await expect
    .poll(() => effectiveOpacity(locator), {
      message: `${name}: should reach full opacity after animations settle`,
      timeout: 10_000,
    })
    .toBeGreaterThan(0.99);

  const box = await locator.boundingBox();
  expect(box, `${name}: should have a bounding box`).not.toBeNull();
  expect(box!.width, `${name}: should have non-zero width`).toBeGreaterThan(0);
  expect(box!.height, `${name}: should have non-zero height`).toBeGreaterThan(0);
}

/**
 * Scrolls an element into view, then asserts it becomes fully visible. Needed
 * for sections that animate in with Framer Motion's `whileInView`, which only
 * fires once the element enters the viewport.
 */
export async function expectVisibleAfterScroll(locator: Locator, label?: string): Promise<void> {
  await locator.scrollIntoViewIfNeeded();
  await expectFullyVisible(locator, label);
}

/**
 * Asserts an element sits inside the viewport bounds. Catches content pushed
 * off-screen or hidden underneath the fixed top bars.
 */
export async function expectWithinViewport(locator: Locator, label?: string): Promise<void> {
  const name = label ?? (await describe(locator));
  await locator.scrollIntoViewIfNeeded();

  const result = await locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      top: r.top,
      left: r.left,
      right: r.right,
      bottom: r.bottom,
      vw: window.innerWidth,
      vh: window.innerHeight,
    };
  });

  expect(result.left, `${name}: should not overflow the left edge`).toBeGreaterThanOrEqual(-1);
  expect(result.right, `${name}: should not overflow the right edge`).toBeLessThanOrEqual(result.vw + 1);
  expect(result.top, `${name}: top should be on screen`).toBeGreaterThanOrEqual(-1);
  expect(result.bottom, `${name}: bottom should be on screen`).toBeLessThanOrEqual(result.vh + 1);
}

/**
 * Asserts two elements' rectangles don't intersect. Used for the fixed chat
 * button, which previously sat on top of the hero's availability badges.
 */
export async function expectNoOverlap(a: Locator, b: Locator, label: string): Promise<void> {
  const boxA = await a.boundingBox();
  const boxB = await b.boundingBox();
  expect(boxA, `${label}: first element has no box`).not.toBeNull();
  expect(boxB, `${label}: second element has no box`).not.toBeNull();

  const overlaps =
    boxA!.x < boxB!.x + boxB!.width &&
    boxA!.x + boxA!.width > boxB!.x &&
    boxA!.y < boxB!.y + boxB!.height &&
    boxA!.y + boxA!.height > boxB!.y;

  expect(overlaps, `${label}: elements overlap (a=${JSON.stringify(boxA)} b=${JSON.stringify(boxB)})`).toBe(
    false,
  );
}

/**
 * Waits until no CSS animations or Web Animations are running, so assertions
 * don't race a transition that is still in flight.
 */
export async function waitForAnimationsToSettle(page: Page): Promise<void> {
  await page.waitForFunction(
    () => document.getAnimations().every((a) => a.playState !== "running"),
    undefined,
    { timeout: 10_000 },
  );
}

/** Best-effort human-readable name for assertion messages. */
async function describe(locator: Locator): Promise<string> {
  try {
    const text = (await locator.first().innerText()).trim().replace(/\s+/g, " ");
    if (text) return `"${text.slice(0, 40)}"`;
  } catch {
    // Element may not be attached yet, or may have no text - fall through.
  }
  return "element";
}
