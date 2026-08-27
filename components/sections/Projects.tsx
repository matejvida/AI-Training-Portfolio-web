"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projects } from "@/data/projects";

export function Projects() {
  return (
    <section id="projects" className="py-24">
      <SectionHeading
        eyebrow="Selected Work"
        title="Projects I've led"
        description="A sample of long-running client engagements spanning mobile, web, AR/VR, and enterprise media platforms."
      />

      <div className="grid gap-6 sm:grid-cols-2">
        {projects.map((project, i) => (
          <motion.article
            key={project.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: (i % 2) * 0.08 }}
            whileHover={{ y: -4 }}
            className="glass-card flex flex-col rounded-xl p-6 transition-shadow hover:shadow-[0_0_30px_rgba(34,211,238,0.08)]"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-slate-100">{project.name}</h3>
              {project.link && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${project.name}`}
                  className="mt-1 shrink-0 text-slate-500 transition-colors hover:text-accent-400"
                >
                  <ArrowUpRight size={18} />
                </a>
              )}
            </div>
            <p className="font-mono text-xs uppercase tracking-wider text-accent-400">
              {project.period} - {project.client}
            </p>
            <p className="mt-3 text-sm text-slate-300">{project.summary}</p>
            <p className="mt-3 text-sm italic text-slate-400">{project.role}</p>
            <p className="mt-3 text-xs text-slate-500">{project.scale}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
