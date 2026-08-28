"use client";

import { useState } from "react";
import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { ArrowLeft, FileText, FolderGit2, KeyRound, LogOut } from "lucide-react";
import type { BlogPost } from "@/data/blogPosts";
import type { GithubProject } from "@/data/githubProjects";
import { BlogAdmin } from "./BlogAdmin";
import { ProjectsAdmin } from "./ProjectsAdmin";
import { changePasswordAction, logoutAction, type ActionResult } from "./actions";

type Tab = "blog" | "projects" | "password";

const initial: ActionResult = { ok: false };

function PasswordPanel() {
  const [state, action] = useFormState(changePasswordAction, initial);
  const { pending } = useFormStatus();

  const field =
    "w-full rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-100 outline-none transition-colors focus:border-accent-500/60";

  return (
    <form action={action} className="glass-card max-w-sm space-y-3 rounded-xl p-5">
      <h2 className="font-mono text-sm uppercase tracking-widest text-accent-400">Change password</h2>
      <div>
        <label className="mb-1.5 block text-sm text-slate-400" htmlFor="currentPassword">
          Current password
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          className={field}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-slate-400" htmlFor="newPassword">
          New password <span className="text-slate-600">(min 10 characters)</span>
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          required
          className={field}
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-accent-500 px-4 py-2 text-sm font-medium text-base-950 transition-colors hover:bg-accent-400 disabled:opacity-50"
      >
        Update password
      </button>
      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-400">Password updated.</p>}
    </form>
  );
}

export function AdminDashboard({ posts, projects }: { posts: BlogPost[]; projects: GithubProject[] }) {
  const [tab, setTab] = useState<Tab>("blog");

  const tabs = [
    { id: "blog" as const, label: "Blog posts", icon: FileText },
    { id: "projects" as const, label: "GitHub repos", icon: FolderGit2 },
    { id: "password" as const, label: "Password", icon: KeyRound },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <nav className="flex flex-wrap gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors ${
                  active ? "bg-accent-500/15 text-accent-400" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon size={15} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {/* The global top nav is hidden on /admin, so this is the way back. */}
          <Link
            href="/"
            className="flex items-center gap-2 rounded-md border border-white/10 px-3 py-1.5 text-sm text-slate-400 transition-colors hover:border-accent-500/40 hover:text-accent-400"
          >
            <ArrowLeft size={15} />
            Main page
          </Link>

          <form action={logoutAction}>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-md border border-white/10 px-3 py-1.5 text-sm text-slate-400 transition-colors hover:border-red-400/40 hover:text-red-400"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </form>
        </div>
      </div>

      {tab === "blog" && <BlogAdmin posts={posts} />}
      {tab === "projects" && <ProjectsAdmin projects={projects} />}
      {tab === "password" && <PasswordPanel />}
    </div>
  );
}
