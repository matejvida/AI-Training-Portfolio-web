import type { Metadata } from "next";
import { isAdminConfigured, isAuthenticated } from "@/lib/auth";
import { getBlogPosts, getGithubProjects } from "@/lib/db";
import { LoginForm } from "./LoginForm";
import { AdminDashboard } from "./AdminDashboard";

export const metadata: Metadata = {
  title: "Admin",
  // The admin area is unlisted; keep it out of search results.
  robots: { index: false, follow: false },
};

// Reads the session cookie and the database, so it must never be prerendered.
export const dynamic = "force-dynamic";

export default function AdminPage() {
  // The gate: unauthenticated requests never get the dashboard, and - just as
  // importantly - never get the content loaded below it.
  if (!isAuthenticated()) {
    return (
      <main className="w-full px-6 pb-24 pt-16">
        <LoginForm configured={isAdminConfigured()} />
      </main>
    );
  }

  return (
    <main className="w-full px-6 pb-24 pt-16">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-8 text-2xl font-semibold text-slate-100">Admin</h1>
        <AdminDashboard posts={getBlogPosts()} projects={getGithubProjects()} />
      </div>
    </main>
  );
}
