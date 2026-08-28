"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const tabs = [
  { href: "/", label: "CV" },
  { href: "/projects", label: "GitHub" },
  { href: "/blog", label: "Blog" },
] as const;

/**
 * Top bar for switching between the three public pages. Distinct from
 * SectionSidebar, which navigates between sections *within* a page.
 *
 * Hidden on `/admin`: the admin area is a private tool, not part of the public
 * site's navigation. It has its own "back to the site" links instead - see
 * `app/admin/LoginForm.tsx` and `app/admin/AdminDashboard.tsx`.
 */
export function TopNav() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-12 items-center justify-center border-b border-white/5 bg-base-950/80 backdrop-blur">
      <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
        {tabs.map((tab) => {
          const isActive = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className="relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors"
            >
              {isActive && (
                <motion.span
                  layoutId="top-nav-active-pill"
                  className="absolute inset-0 rounded-full bg-accent-500/15"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span
                className={`relative z-10 ${isActive ? "text-accent-400" : "text-slate-400 hover:text-slate-200"}`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
