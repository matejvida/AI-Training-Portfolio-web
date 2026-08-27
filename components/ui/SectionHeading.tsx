"use client";

import { motion } from "framer-motion";

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5 }}
      className="mb-10"
    >
      <p className="mb-2 font-mono text-sm uppercase tracking-widest text-accent-400">{eyebrow}</p>
      <h2 className="text-3xl font-bold text-slate-100 sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 max-w-2xl text-slate-400">{description}</p>}
    </motion.div>
  );
}
