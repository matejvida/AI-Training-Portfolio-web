"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, ExternalLink, Github } from "lucide-react";
import type { GithubProject } from "@/data/githubProjects";

export function GithubRepoCard({ project, index }: { project: GithubProject; index: number }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(project.cloneCommand);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API can be unavailable (e.g. insecure context) - the
      // command is still visible in the code block for manual copying.
    }
  }

  return (
    <motion.article
      // The slug is the anchor ProjectsSidebar scrolls to; scroll-mt keeps the
      // card clear of the fixed bars once it lands.
      id={project.slug}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: (index % 2) * 0.08 }}
      // min-w-0: as a grid item this defaults to min-width:auto and would
      // stretch to fit the un-wrappable clone command, pushing the page wider
      // than a phone viewport. See the note on the <code> element below.
      className="glass-card flex min-w-0 scroll-mt-32 flex-col rounded-xl p-6 md:scroll-mt-20"
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Github size={18} className="text-accent-400" />
          <h3 className="text-lg font-semibold text-slate-100">{project.title}</h3>
        </div>
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.title} on GitHub`}
          className="mt-1 shrink-0 text-slate-500 transition-colors hover:text-accent-400"
        >
          <ExternalLink size={18} />
        </a>
      </div>

      <p className="mt-2 text-sm text-slate-300">{project.description}</p>
      <p className="mt-3 text-sm italic text-slate-400">{project.whyBuilt}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {project.techStack.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-400"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-4 flex min-w-0 items-center justify-between gap-2 rounded-md border border-white/10 bg-black/30 px-3 py-2">
        {/* min-w-0 is load-bearing at every level of this chain: flex and grid
            items default to min-width:auto, so without it the un-wrappable
            command stretches the row, the card, and ultimately the page, and
            overflow-x-auto below never gets the chance to scroll. */}
        <code className="min-w-0 overflow-x-auto whitespace-nowrap text-xs text-slate-400">
          {project.cloneCommand}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy clone command"
          className="shrink-0 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-accent-400"
        >
          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
        </button>
      </div>
    </motion.article>
  );
}
