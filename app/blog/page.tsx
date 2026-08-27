import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BlogSidebar } from "@/components/BlogSidebar";
import { BlogPostCard } from "@/components/BlogPostCard";
import { getBlogPosts } from "@/lib/db";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: `Blog - ${profile.name}`,
  description: "Notes on software delivery, engineering leadership, and lessons from the field.",
};

// Posts are read from SQLite per request, so the page must not be statically
// prerendered at build time - otherwise edits to the database wouldn't show up.
export const dynamic = "force-dynamic";

export default function BlogPage() {
  const posts = getBlogPosts();

  return (
    <>
      <BlogSidebar posts={posts.map(({ slug, title }) => ({ slug, title }))} />

      <main className="w-full px-6 pb-24 pt-32 md:pl-64 md:pt-12">
        <div className="mx-auto max-w-3xl">
          <SectionHeading
            eyebrow="Writing"
            title="Blog"
            description="Notes on software delivery, engineering leadership, and lessons from the field."
          />

          {posts.length === 0 ? (
            <p className="text-slate-400">No posts yet.</p>
          ) : (
            <div className="space-y-10">
              {posts.map((post) => (
                <BlogPostCard key={post.slug} post={post} />
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
