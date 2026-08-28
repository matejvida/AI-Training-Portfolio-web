"use client";

import { FileText } from "lucide-react";
import { SectionSidebar, type SidebarItem } from "@/components/SectionSidebar";
import { SidebarFooter } from "@/components/SidebarFooter";

/**
 * The blog's post navigation. Takes the already-loaded posts from the server
 * component so the sidebar doesn't need its own data fetch.
 */
export function BlogSidebar({ posts }: { posts: { slug: string; title: string }[] }) {
  const items: SidebarItem[] = posts.map((post) => ({
    id: post.slug,
    label: post.title,
    icon: FileText,
  }));

  return (
    <SectionSidebar
      title="Blog"
      subtitle={`${posts.length} ${posts.length === 1 ? "post" : "posts"}`}
      items={items}
      footer={<SidebarFooter />}
    />
  );
}
