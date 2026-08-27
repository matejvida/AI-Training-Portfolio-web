"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Globe2, Laptop, MapPinned } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { deliverables, valueProps } from "@/data/skills";
import { profile } from "@/data/profile";

export function ValueProposition() {
  return (
    <section id="value" className="py-24">
      <SectionHeading
        eyebrow="Why work with me"
        title="What I deliver and the value I bring"
        description="14 years of turning technical depth into predictable, well-communicated delivery - for startups and enterprise programs alike."
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {valueProps.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className="glass-card rounded-xl p-6"
          >
            <h3 className="mb-2 font-semibold text-slate-100">{item.title}</h3>
            <p className="text-sm text-slate-400">{item.detail}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5 }}
        className="glass-card mt-8 rounded-xl p-6"
      >
        <h3 className="mb-4 font-mono text-sm uppercase tracking-widest text-accent-400">
          What I can deliver
        </h3>
        <ul className="grid gap-3 sm:grid-cols-2">
          {deliverables.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-slate-300">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent-500" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mt-8 grid gap-4 sm:grid-cols-3"
      >
        <div className="glass-card flex items-start gap-3 rounded-xl p-5">
          <Laptop size={20} className="mt-0.5 shrink-0 text-accent-400" />
          <div>
            <p className="font-medium text-slate-100">Flexible commitment</p>
            <p className="text-sm text-slate-400">{profile.availability.commitment}</p>
          </div>
        </div>
        <div className="glass-card flex items-start gap-3 rounded-xl p-5">
          <Globe2 size={20} className="mt-0.5 shrink-0 text-accent-400" />
          <div>
            <p className="font-medium text-slate-100">Remote-first</p>
            <p className="text-sm text-slate-400">{profile.availability.workStyle}</p>
          </div>
        </div>
        <div className="glass-card flex items-start gap-3 rounded-xl p-5">
          <MapPinned size={20} className="mt-0.5 shrink-0 text-accent-400" />
          <div>
            <p className="font-medium text-slate-100">Based in Zagreb</p>
            <p className="text-sm text-slate-400">{profile.availability.onSite}</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
