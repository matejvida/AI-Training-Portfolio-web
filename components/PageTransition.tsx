"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Animates page content in when navigating between top-level routes.
 *
 * Keying the wrapper on the pathname remounts it on every navigation, which
 * replays the CSS enter animation.
 *
 * Deliberately CSS-only, and deliberately enter-only:
 *
 * - `AnimatePresence` exit animations don't work here. The App Router doesn't
 *   remount the root layout on navigation, it swaps `children` in place, so
 *   AnimatePresence ends up running the *exit* animation over the *new* page's
 *   DOM and (with `mode="wait"`) never mounts a copy to fade back in - leaving
 *   the page stuck at `opacity: 0`.
 * - A CSS animation ends at `opacity: 1` on its own, so a page can never be
 *   left invisible by a mis-timed or interrupted JS animation.
 *
 * The animation is also skipped on the very first render. `animate-page-in`
 * fills backwards, so it holds the wrapper at `opacity: 0` until the animation
 * starts - on a large page whose hydration is slow that leaves the content
 * blank for a noticeable moment on a cold load. Animating only once the user
 * has actually navigated keeps first paint instant.
 *
 * If you change any of this, verify it two ways: *navigate* between pages, and
 * load each URL directly. Each catches a failure the other misses - a direct
 * load passes even when client-side navigation is broken, and vice versa.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Latches on the first route change and stays true, so returning to the
  // page the user landed on still animates.
  const landingPath = useRef(pathname);
  const hasNavigated = useRef(false);
  if (pathname !== landingPath.current) hasNavigated.current = true;

  return (
    <div key={pathname} className={hasNavigated.current ? "animate-page-in" : undefined}>
      {children}
    </div>
  );
}
