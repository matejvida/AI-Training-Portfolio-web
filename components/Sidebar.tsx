"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  Code2,
  FolderKanban,
  Linkedin,
  Mail,
  Menu,
  Star,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { sections, type SectionId } from "@/lib/sections";
import { useActiveSection } from "@/lib/useActiveSection";
import { profile } from "@/data/profile";

const icons: Record<string, LucideIcon> = {
  user: User,
  briefcase: Briefcase,
  folder: FolderKanban,
  code: Code2,
  star: Star,
  mail: Mail,
};

export function Sidebar() {
  const sectionIds = sections.map((s) => s.id) as SectionId[];
  const activeId = useActiveSection(sectionIds);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavigate = (id: SectionId) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile top bar - sits below the global TopNav (h-12) */}
      <div className="fixed inset-x-0 top-12 z-40 flex items-center justify-between border-b border-white/5 bg-base-950/80 px-4 py-3 backdrop-blur md:hidden">
        <span className="font-mono text-sm text-slate-200">{profile.name}</span>
        <button
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-md p-2 text-slate-300 hover:bg-white/5"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile dropdown nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed inset-x-0 top-[6.25rem] z-40 border-b border-white/5 bg-base-950/95 px-4 py-3 backdrop-blur md:hidden"
          >
            {sections.map((section) => {
              const Icon = icons[section.icon];
              return (
                <button
                  key={section.id}
                  onClick={() => handleNavigate(section.id)}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm ${
                    activeId === section.id ? "bg-accent-500/10 text-accent-400" : "text-slate-300"
                  }`}
                >
                  {Icon && <Icon size={16} />}
                  {section.label}
                </button>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Desktop left sidebar - starts below the global TopNav (h-12) */}
      <aside className="fixed bottom-0 left-0 top-12 z-30 hidden w-64 flex-col justify-between border-r border-white/5 bg-base-950/60 px-6 py-10 backdrop-blur md:flex">
        <div>
          <div className="mb-10">
            <p className="font-mono text-lg font-semibold text-slate-100">{profile.name}</p>
            <p className="mt-1 text-sm text-slate-400">{profile.title}</p>
          </div>

          <nav className="flex flex-col gap-1">
            {sections.map((section) => {
              const Icon = icons[section.icon];
              const isActive = activeId === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => handleNavigate(section.id)}
                  className="group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors"
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      className="absolute inset-0 rounded-md bg-accent-500/10"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span
                    className={`relative z-10 flex items-center gap-3 ${
                      isActive ? "text-accent-400" : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  >
                    {Icon && <Icon size={16} />}
                    {section.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            Open to new engagements
          </div>
          <div className="flex gap-3">
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="rounded-md border border-white/10 p-2 text-slate-400 transition-colors hover:border-accent-500/40 hover:text-accent-400"
            >
              <Mail size={16} />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="rounded-md border border-white/10 p-2 text-slate-400 transition-colors hover:border-accent-500/40 hover:text-accent-400"
            >
              <Linkedin size={16} />
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
