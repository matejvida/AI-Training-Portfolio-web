"use client";

import { usePathname } from "next/navigation";
import { profile } from "@/data/profile";

/**
 * Site-wide footer bar, fixed to the bottom of the viewport on every public
 * page. Together with `TopNav` it forms a fixed frame, and page content
 * scrolls in the band between the two.
 *
 * Hidden on `/admin` for the same reason `TopNav` is: the admin area is a
 * private tool and deliberately carries none of the public site's chrome.
 *
 * Layout note: this is `h-12` (48px), the same as `TopNav`. Several offsets
 * are derived from that height - see the "Layout offset math" section in
 * CLAUDE.md before changing it.
 */
export function SiteFooter() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 flex h-12 items-center justify-center border-t border-white/5 bg-base-950/80 px-6 backdrop-blur">
      <p className="truncate text-xs text-slate-500">
        © {new Date().getFullYear()} {profile.name} · {profile.location} · Built with Next.js
      </p>
    </footer>
  );
}
