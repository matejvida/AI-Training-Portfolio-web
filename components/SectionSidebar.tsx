"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, type LucideIcon } from "lucide-react";
import { useActiveSection } from "@/lib/useActiveSection";

export type SidebarItem = {
  /** Must match the `id` of the section element this entry scrolls to. */
  id: string;
  label: string;
  icon?: LucideIcon;
};

/**
 * The in-page section navigation shared by all three public pages - the CV
 * (`Sidebar`), the GitHub projects page (`ProjectsSidebar`), and the blog
 * (`BlogSidebar`). A fixed left rail on desktop, a collapsible bar below the
 * global TopNav on mobile, highlighting whichever section is in view.
 *
 * Layout note: `top-12` on both bars clears the fixed global TopNav (h-12),
 * and the mobile dropdown sits at `top-[6.25rem]` (TopNav + this bar). See
 * the "Layout offset math" section in CLAUDE.md before changing these.
 */
export function SectionSidebar({
  title,
  subtitle,
  items,
  footer,
}: {
  title: string;
  subtitle?: string;
  items: SidebarItem[];
  footer?: React.ReactNode;
}) {
  const activeId = useActiveSection(items.map((item) => item.id));
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavigate = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile bar - sits below the global TopNav */}
      <div className="fixed inset-x-0 top-12 z-40 flex items-center justify-between border-b border-white/5 bg-base-950/80 px-4 py-3 backdrop-blur md:hidden">
        <span className="truncate font-mono text-sm text-slate-200">{title}</span>
        <button
          aria-label="Toggle section menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
          className="shrink-0 rounded-md p-2 text-slate-300 hover:bg-white/5"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed inset-x-0 top-[6.25rem] z-40 max-h-[60vh] overflow-y-auto border-b border-white/5 bg-base-950/95 px-4 py-3 backdrop-blur md:hidden"
          >
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  aria-current={activeId === item.id ? "true" : undefined}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm ${
                    activeId === item.id ? "bg-accent-500/10 text-accent-400" : "text-slate-300"
                  }`}
                >
                  {Icon && <Icon size={16} className="shrink-0" />}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>

      {/*
        Desktop left rail. `fixed` keeps it still while the page scrolls, and
        it spans the band between the two fixed bars (`top-12` clears TopNav,
        `bottom-12` clears SiteFooter). Its own header and footer stay put and
        only the item list scrolls, so a long list (a blog with many posts)
        never pushes the contact links out of reach.

        `min-h-0` on the nav is what actually lets it scroll - without it a
        flex child refuses to shrink below its content and the rail grows
        past the viewport instead.
      */}
      <aside className="fixed bottom-12 left-0 top-12 z-30 hidden w-64 flex-col border-r border-white/5 bg-base-950/60 px-6 py-10 backdrop-blur md:flex">
        <div className="shrink-0">
          <div className="mb-10">
            <p className="font-mono text-lg font-semibold text-slate-100">{title}</p>
            {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
          </div>
        </div>

        <nav className="-mr-3 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pr-3">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? "true" : undefined}
                // Labels are truncated to fit the rail; the tooltip gives the
                // full title back for long post and repository names.
                title={item.label}
                // shrink-0: inside the scrolling column, items must keep
                // their height and overflow rather than being squashed.
                className="group relative flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors"
              >
                {isActive && (
                  <motion.span
                    layoutId="section-sidebar-active-pill"
                    className="absolute inset-0 rounded-md bg-accent-500/10"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span
                  className={`relative z-10 flex min-w-0 items-center gap-3 ${
                    isActive ? "text-accent-400" : "text-slate-400 group-hover:text-slate-200"
                  }`}
                >
                  {Icon && <Icon size={16} className="shrink-0" />}
                  <span className="truncate">{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {footer && <div className="mt-8 shrink-0 space-y-3">{footer}</div>}
      </aside>
    </>
  );
}
