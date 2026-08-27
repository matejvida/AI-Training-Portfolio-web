/**
 * Placeholder GitHub repositories shown on the /projects page. Replace each
 * entry's title, description, whyBuilt, techStack, and URLs with a real
 * repository - the shape (fields required) should stay the same so
 * components/GithubRepoCard.tsx and lib/cvContext.ts keep working.
 */
export type GithubProject = {
  slug: string;
  title: string;
  description: string;
  whyBuilt: string;
  techStack: string[];
  githubUrl: string;
  cloneCommand: string;
};

export const githubProjects: GithubProject[] = [
  {
    slug: "project-one",
    title: "Placeholder Project One",
    description: "Replace this with a short, concrete description of what the project does.",
    whyBuilt: "Replace this with why you built it - the problem it solved or the thing you wanted to learn.",
    techStack: ["TypeScript", "Next.js"],
    githubUrl: "https://github.com/matejvida/project-one",
    cloneCommand: "git clone https://github.com/matejvida/project-one.git",
  },
  {
    slug: "project-two",
    title: "Placeholder Project Two",
    description: "Replace this with a short, concrete description of what the project does.",
    whyBuilt: "Replace this with why you built it - the problem it solved or the thing you wanted to learn.",
    techStack: ["Kotlin", "Android"],
    githubUrl: "https://github.com/matejvida/project-two",
    cloneCommand: "git clone https://github.com/matejvida/project-two.git",
  },
  {
    slug: "project-three",
    title: "Placeholder Project Three",
    description: "Replace this with a short, concrete description of what the project does.",
    whyBuilt: "Replace this with why you built it - the problem it solved or the thing you wanted to learn.",
    techStack: ["Node.js", "Docker"],
    githubUrl: "https://github.com/matejvida/project-three",
    cloneCommand: "git clone https://github.com/matejvida/project-three.git",
  },
  {
    slug: "project-four",
    title: "Placeholder Project Four",
    description: "Replace this with a short, concrete description of what the project does.",
    whyBuilt: "Replace this with why you built it - the problem it solved or the thing you wanted to learn.",
    techStack: ["Python", "Automation"],
    githubUrl: "https://github.com/matejvida/project-four",
    cloneCommand: "git clone https://github.com/matejvida/project-four.git",
  },
  {
    slug: "project-five",
    title: "Placeholder Project Five",
    description: "Replace this with a short, concrete description of what the project does.",
    whyBuilt: "Replace this with why you built it - the problem it solved or the thing you wanted to learn.",
    techStack: ["React", "GraphQL"],
    githubUrl: "https://github.com/matejvida/project-five",
    cloneCommand: "git clone https://github.com/matejvida/project-five.git",
  },
];
