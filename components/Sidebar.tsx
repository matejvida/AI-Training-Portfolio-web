"use client";

import { Briefcase, Code2, FolderKanban, Mail, Star, User, type LucideIcon } from "lucide-react";
import { SectionSidebar, type SidebarItem } from "@/components/SectionSidebar";
import { SidebarFooter } from "@/components/SidebarFooter";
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
    <SectionSidebar title={profile.name} subtitle={profile.title} items={items} footer={<SidebarFooter />} />
  );
}
