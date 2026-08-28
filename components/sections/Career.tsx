"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { experience, education, certifications } from "@/data/experience";

export function Career() {
  return (
    <section id="career" className="py-24">
      <SectionHeading
        eyebrow="My Career"
        title="14+ years, from writing code to running programs"
        description="Developer, then project manager, then both at once, then C-level - and now enterprise programs. The through-line is that I never stopped understanding the work I was managing."
      />

      <div className="relative border-l border-white/10 pl-8">
        {experience.map((entry, i) => (
          <motion.div
            key={entry.company + entry.period}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: i * 0.05 }}
            className="relative mb-10 last:mb-0"
          >
            <span className="absolute -left-[2.35rem] top-1.5 h-3 w-3 rounded-full border-2 border-accent-500 bg-base-950" />
            <p className="font-mono text-xs uppercase tracking-wider text-accent-400">{entry.period}</p>
            <h3 className="mt-1 text-xl font-semibold text-slate-100">{entry.role}</h3>
            <p className="text-sm text-slate-400">
              {entry.company} - {entry.location}
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
              {entry.description.map((line, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="text-accent-500">-</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      <div className="mt-16 grid gap-8 sm:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="glass-card rounded-xl p-6"
        >
          <h3 className="mb-4 font-mono text-sm uppercase tracking-widest text-accent-400">Education</h3>
          <ul className="space-y-4">
            {education.map((entry) => (
              <li key={entry.title}>
                <p className="text-sm text-slate-500">{entry.period}</p>
                <p className="font-medium text-slate-100">{entry.title}</p>
                <p className="text-sm text-slate-400">{entry.institution}</p>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass-card rounded-xl p-6"
        >
          <h3 className="mb-4 font-mono text-sm uppercase tracking-widest text-accent-400">Certifications</h3>
          <ul className="space-y-4">
            {certifications.map((entry) => (
              <li key={entry.title}>
                <p className="text-sm text-slate-500">{entry.year}</p>
                <p className="font-medium text-slate-100">{entry.title}</p>
                <p className="text-sm text-slate-400">{entry.issuer}</p>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
