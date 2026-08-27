"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { CalendarDays, Clock } from "lucide-react";
import type { BlogPost } from "@/data/blogPosts";

/** Formats an ISO date (YYYY-MM-DD) for display, e.g. "1 August 2026". */
function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function BlogPostCard({ post }: { post: BlogPost }) {
  return (
    <motion.article
      id={post.slug}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5 }}
      className="glass-card scroll-mt-32 overflow-hidden rounded-xl md:scroll-mt-20"
    >
      <div className="relative aspect-[16/9] w-full bg-base-900">
        <Image
          src={post.coverImage}
          alt={post.coverAlt}
          fill
          sizes="(max-width: 768px) 100vw, 768px"
          className="object-cover"
        />
      </div>

      <div className="p-6">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <CalendarDays size={14} />
            {formatDate(post.publishedAt)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={14} />
            {post.readingMinutes} min read
          </span>
        </div>

        <h2 className="mt-3 text-2xl font-semibold text-slate-100">{post.title}</h2>
        <p className="mt-2 text-slate-400">{post.description}</p>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">{post.body}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-400"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
