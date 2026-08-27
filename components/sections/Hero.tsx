"use client";

import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { profile } from "@/data/profile";
import { Badge } from "@/components/ui/Badge";

export function Hero() {
  return (
    <section
      id="about"
      className="flex min-h-[calc(100vh-6.25rem)] flex-col justify-center py-24 md:min-h-[calc(100vh-3rem)]"
    >
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-4 font-mono text-sm uppercase tracking-widest text-accent-400"
      >
        Who I am
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-4xl font-bold leading-tight text-slate-100 sm:text-5xl lg:text-6xl"
      >
        Hi, I&apos;m <span className="text-gradient">{profile.name}</span>.
        <br />
        {profile.title}.
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mt-6 max-w-2xl text-lg text-slate-400"
      >
        {profile.tagline}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="mt-6 flex items-center gap-2 text-sm text-slate-400"
      >
        <MapPin size={16} className="text-accent-400" />
        {profile.location} - {profile.yearsExperience}+ years in software delivery
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        // The right gutter on mobile keeps the badges out of the horizontal
        // band occupied by the fixed chat button, so they never sit underneath
        // it at any scroll position.
        className="mt-8 flex flex-wrap gap-3 pr-20 sm:pr-0"
      >
        <Badge>{profile.availability.commitment}</Badge>
        <Badge>{profile.availability.workStyle}</Badge>
        <Badge>{profile.availability.onSite}</Badge>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="mt-10 space-y-4 max-w-2xl text-slate-300"
      >
        {profile.bio.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </motion.div>
    </section>
  );
}
