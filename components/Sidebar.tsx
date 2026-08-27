"use client";

import Link from "next/link";
import {
  Briefcase,
  Code2,
  FolderKanban,
  Linkedin,
  Mail,
  ShieldCheck,
  Star,
  User,
  type LucideIcon,
} from "lucide-react";
import { SectionSidebar, type SidebarItem } from "@/components/SectionSidebar";
import { sections } from "@/lib/sections";
import { profile } from "@/data/profile";

const icons: Record<string, LucideIcon> = {
  user: User,
  briefcase: Briefcase,
  folder: FolderKanban,
  code: Code2,
  star: Star,
  mail: Mail,
};

/** The CV page's section navigation, built from `lib/sections.ts`. */
export function Sidebar() {
  const items: SidebarItem[] = sections.map((section) => ({
    id: section.id,
    label: section.label,
    icon: icons[section.icon],
  }));

  return (
    <SectionSidebar
      title={profile.name}
      subtitle={profile.title}
      items={items}
      footer={
        <>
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
            {/* Visible entry point to /admin, added for demoing. Remove this
                link before going live if you'd rather keep the admin area
                unadvertised - it is password-protected either way. */}
            <Link
              href="/admin"
              aria-label="Admin"
              title="Admin"
              className="rounded-md border border-white/10 p-2 text-slate-400 transition-colors hover:border-accent-500/40 hover:text-accent-400"
            >
              <ShieldCheck size={16} />
            </Link>
          </div>
        </>
      }
    />
  );
}
