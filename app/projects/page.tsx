import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GithubRepoCard } from "@/components/GithubRepoCard";
import { getGithubProjects } from "@/lib/db";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: `GitHub Projects - ${profile.name}`,
  description:
    "Personal and open-source repositories, with clone instructions and the story behind each one.",
};

// Projects are read from SQLite per request, so the page must not be
// statically prerendered at build time.
export const dynamic = "force-dynamic";

export default function ProjectsPage() {
  const githubProjects = getGithubProjects();

  return (
    <main className="w-full px-6 pb-16 pt-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="Open Source"
          title="GitHub Projects"
          description="A few things I've built outside of client work, with what they do, why I built them, and how to clone them."
        />

        {githubProjects.length === 0 ? (
          <p className="text-slate-400">No projects yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {githubProjects.map((project, i) => (
              <GithubRepoCard key={project.slug} project={project} index={i} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
