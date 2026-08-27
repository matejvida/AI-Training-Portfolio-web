"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { profile } from "@/data/profile";

type Status = "idle" | "submitting" | "success" | "error";

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    const form = event.currentTarget;
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: "Something went wrong." }));
        throw new Error(body.error ?? "Something went wrong.");
      }

      setStatus("success");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <section id="contact" className="py-24">
      <SectionHeading
        eyebrow="Get in touch"
        title="Let's talk about your project"
        description="Whether it's a part-time consulting engagement or a full-time role - remote, or on-site in Zagreb - I'd like to hear about it."
      />

      <div className="grid gap-8 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="glass-card space-y-5 rounded-xl p-6 lg:col-span-2"
        >
          <a
            href={`mailto:${profile.email}`}
            className="flex items-center gap-3 text-sm text-slate-300 hover:text-accent-400"
          >
            <Mail size={18} className="text-accent-400" />
            {profile.email}
          </a>
          <a
            href={`tel:${profile.phone.replace(/\s+/g, "")}`}
            className="flex items-center gap-3 text-sm text-slate-300 hover:text-accent-400"
          >
            <Phone size={18} className="text-accent-400" />
            {profile.phone}
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 text-sm text-slate-300 hover:text-accent-400"
          >
            <Linkedin size={18} className="text-accent-400" />
            linkedin.com/in/matejvida
          </a>
          <div className="flex items-center gap-3 text-sm text-slate-300">
            <MapPin size={18} className="text-accent-400" />
            {profile.location}
          </div>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          onSubmit={handleSubmit}
          className="glass-card space-y-4 rounded-xl p-6 lg:col-span-3"
        >
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm text-slate-400">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              className="w-full rounded-md border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-slate-100 outline-none transition-colors focus:border-accent-500/60"
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm text-slate-400">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full rounded-md border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-slate-100 outline-none transition-colors focus:border-accent-500/60"
            />
          </div>
          <div>
            <label htmlFor="message" className="mb-1.5 block text-sm text-slate-400">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              required
              rows={4}
              className="w-full resize-none rounded-md border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-slate-100 outline-none transition-colors focus:border-accent-500/60"
            />
          </div>
          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full rounded-md bg-gradient-to-r from-accent-500 to-violet-500 px-4 py-2.5 text-sm font-medium text-base-950 transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {status === "submitting" ? "Sending..." : "Send message"}
          </button>

          {status === "success" && (
            <p className="text-sm text-emerald-400">
              Thanks for reaching out! I&apos;ll get back to you soon.
            </p>
          )}
          {status === "error" && <p className="text-sm text-red-400">{errorMessage}</p>}
        </motion.form>
      </div>

      <p className="mt-16 text-center text-xs text-slate-600">
        © {new Date().getFullYear()} {profile.name}. Built with Next.js.
      </p>
    </section>
  );
}
