"use client";

import { Github } from "lucide-react";
import { SectionSidebar, type SidebarItem } from "@/components/SectionSidebar";
import { SidebarFooter } from "@/components/SidebarFooter";

/**
 * The GitHub projects page's repository navigation. Takes the already-loaded
 * projects from the server component so the sidebar needs no data fetch of
 * its own.
 */
export function ProjectsSidebar({ projects }: { projects: { slug: string; title: string }[] }) {
  const items: SidebarItem[] = projects.map((project) => ({
    id: project.slug,
    label: project.title,
    icon: Github,
  }));

  return (
    <SectionSidebar
      title="Projects"
      subtitle={`${projects.length} ${projects.length === 1 ? "repository" : "repositories"}`}
      items={items}
      footer={<SidebarFooter />}
    />
  );
}
