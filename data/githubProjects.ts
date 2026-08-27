/**
 * Seed data for the GitHub projects shown on the /projects page. This is the
 * *source of truth for seeding only* - at runtime the page reads projects
 * from the SQLite database (see lib/db.ts), which is populated from this
 * array the first time the app starts with an empty database.
 *
 * Replace each entry's title, description, whyBuilt, techStack, and URLs with
 * a real repository, then run `npm run db:reset` to re-seed. The shape must
 * stay the same so components/GithubRepoCard.tsx and lib/db.ts keep working.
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

export const githubProjectSeed: GithubProject[] = [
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
