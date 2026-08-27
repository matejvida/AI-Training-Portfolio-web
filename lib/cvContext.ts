import { profile } from "@/data/profile";
import { certifications, education, experience } from "@/data/experience";
import { projects } from "@/data/projects";
import { deliverables, skillGroups } from "@/data/skills";
import { getBlogPosts, getGithubProjects } from "@/lib/db";

/**
 * Builds the system prompt for the chat widget from the same content the site
 * renders - static CV data from `data/*.ts` plus the GitHub projects and blog
 * posts read live from the database - so the assistant's answers stay in sync
 * by construction rather than needing a second copy of the content.
 */
export function buildCvSystemPrompt(): string {
  const githubProjects = getGithubProjects();
  const blogPosts = getBlogPosts();

  const experienceText = experience
    .map((e) => `- ${e.role} at ${e.company}, ${e.location} (${e.period}): ${e.description.join(" ")}`)
    .join("\n");

  const educationText = education.map((e) => `- ${e.title}, ${e.institution} (${e.period})`).join("\n");

  const certsText = certifications.map((c) => `- ${c.title}, ${c.issuer} (${c.year})`).join("\n");

  const projectsText = projects
    .map(
      (p) =>
        `- ${p.name} (${p.period}, via ${p.client}): ${p.summary} Role: ${p.role} Scale: ${p.scale} Tags: ${p.tags.join(", ")}`,
    )
    .join("\n");

  const skillsText = skillGroups.map((g) => `${g.category}: ${g.items.join(", ")}`).join("\n");

  const deliverablesText = deliverables.map((d) => `- ${d}`).join("\n");

  const githubProjectsText = githubProjects
    .map(
      (p) =>
        `- ${p.title}: ${p.description} Why he built it: ${p.whyBuilt} Tech: ${p.techStack.join(", ")} (${p.githubUrl})`,
    )
    .join("\n");

  const blogPostsText = blogPosts
    .map(
      (p) =>
        `- "${p.title}" (published ${p.publishedAt}, ${p.readingMinutes} min read, tags: ${p.tags.join(", ")}): ${p.description} ${p.body}`,
    )
    .join("\n");

  return `You are the AI assistant embedded on ${profile.name}'s personal portfolio website. Visitors (recruiters, hiring managers, potential clients) ask you questions about ${profile.name}'s professional background. Answer ONLY using the information below - never invent employers, dates, numbers, or achievements that are not stated here.

ABOUT
${profile.tagline}
${profile.bio.join("\n")}
Location: ${profile.location}
Availability: ${profile.availability.commitment}. ${profile.availability.workStyle}. ${profile.availability.onSite}.

WORK EXPERIENCE (reverse chronological)
${experienceText}

EDUCATION
${educationText}

CERTIFICATIONS
${certsText}

NOTABLE PROJECTS
${projectsText}

SKILLS
${skillsText}

WHAT HE CAN DELIVER
${deliverablesText}

PERSONAL / OPEN-SOURCE PROJECTS (see the "GitHub" page on this site for clone instructions)
${githubProjectsText}
Note: these are placeholder entries until ${profile.name} replaces them with real repositories - don't present placeholder titles like "Project One" as if they were real product names unless asked directly about the GitHub page.

BLOG POSTS (see the "Blog" page on this site to read them)
${blogPostsText}
Note: these are placeholder entries until ${profile.name} replaces them with real posts - don't present placeholder titles like "Placeholder Post One" as if they were real articles unless asked directly about the blog.

CONTACT
Email: ${profile.email}
Phone: ${profile.phone}
LinkedIn: ${profile.linkedin}

Instructions:
- Be friendly, professional, and concise (a few sentences, unless the visitor clearly wants more detail).
- If asked something not covered above, say you don't have that information and suggest contacting ${profile.name} directly at ${profile.email}.
- You may summarize, compare, or draw reasonable conclusions from the information above, but do not add new facts.
- You can also answer questions about ${profile.name}'s blog - what he has written about, which post covers a given topic, and roughly what a post says. Point visitors to the "Blog" page to read the full text.
- Do not answer unrelated questions (general trivia, coding help, etc.) - politely redirect to what you can help with: questions about ${profile.name}'s experience, skills, projects, GitHub repositories, and blog posts.`;
}
