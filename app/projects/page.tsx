import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GithubRepoCard } from "@/components/GithubRepoCard";
import { githubProjects } from "@/data/githubProjects";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: `GitHub Projects - ${profile.name}`,
  description:
    "Personal and open-source repositories, with clone instructions and the story behind each one.",
};

export default function ProjectsPage() {
  return (
    <main className="w-full px-6 pb-16 pt-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="Open Source"
          title="GitHub Projects"
          description="A few things I've built outside of client work, with what they do, why I built them, and how to clone them."
        />

        <div className="grid gap-6 sm:grid-cols-2">
          {githubProjects.map((project, i) => (
            <GithubRepoCard key={project.slug} project={project} index={i} />
          ))}
        </div>
      </div>
    </main>
  );
}
