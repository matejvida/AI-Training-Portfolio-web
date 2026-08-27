import "server-only";
import type { GithubProject } from "@/data/githubProjects";

/**
 * Fetches public repository metadata from the GitHub REST API so the admin
 * page can fill in a project from just a repo link.
 *
 * Unauthenticated requests are limited to 60/hour per IP. Setting a
 * GITHUB_TOKEN (a classic token with no scopes is enough for public repos)
 * raises that to 5,000/hour; it is optional.
 */

type GithubRepoResponse = {
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  topics?: string[];
  clone_url: string;
  html_url: string;
  private: boolean;
};

/**
 * Extracts `owner/repo` from the forms people actually paste: a web URL, a
 * clone URL, an SSH remote, or the bare shorthand.
 */
export function parseRepoPath(input: string): string | null {
  const trimmed = input
    .trim()
    .replace(/\.git$/, "")
    .replace(/\/+$/, "");
  if (!trimmed) return null;

  const patterns = [
    /^https?:\/\/(?:www\.)?github\.com\/([^/\s]+)\/([^/\s]+)/i,
    /^git@github\.com:([^/\s]+)\/([^/\s]+)$/i,
    /^([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)$/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) return `${match[1]}/${match[2]}`;
  }
  return null;
}

/** Turns a repo name like `my-cool-project` into a display title. */
function toTitle(name: string): string {
  return name
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export type FetchRepoResult = { ok: true; project: GithubProject } | { ok: false; error: string };

/**
 * Looks up a public repository and maps it onto our GithubProject shape.
 * `whyBuilt` is left for the author to write - GitHub can't know it.
 */
export async function fetchRepoAsProject(input: string): Promise<FetchRepoResult> {
  const repoPath = parseRepoPath(input);
  if (!repoPath) {
    return { ok: false, error: "That doesn't look like a GitHub repository link." };
  }

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    // GitHub rejects API requests without a User-Agent.
    "User-Agent": "matej-vida-portfolio",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  let response: Response;
  try {
    response = await fetch(`https://api.github.com/repos/${repoPath}`, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return { ok: false, error: "Couldn't reach GitHub. Check your connection and try again." };
  }

  if (response.status === 404) {
    return { ok: false, error: `Repository "${repoPath}" not found, or it isn't public.` };
  }
  if (response.status === 403 || response.status === 429) {
    return {
      ok: false,
      error: "GitHub rate limit reached. Wait a while, or set GITHUB_TOKEN to raise the limit.",
    };
  }
  if (!response.ok) {
    return { ok: false, error: `GitHub returned an error (${response.status}).` };
  }

  const repo = (await response.json()) as GithubRepoResponse;

  // Defensive: a token could grant visibility of a private repo, which has no
  // business being published on a public portfolio page.
  if (repo.private) {
    return { ok: false, error: "That repository is private - only public repos can be added." };
  }

  const techStack = [repo.language, ...(repo.topics ?? [])]
    .filter((value): value is string => Boolean(value))
    .slice(0, 6);

  return {
    ok: true,
    project: {
      slug: repo.full_name.replace("/", "-").toLowerCase(),
      title: toTitle(repo.name),
      description: repo.description ?? "",
      whyBuilt: "",
      techStack,
      githubUrl: repo.html_url,
      cloneCommand: `git clone ${repo.clone_url}`,
    },
  };
}
