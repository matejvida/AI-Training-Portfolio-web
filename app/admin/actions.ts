"use server";

import { revalidatePath } from "next/cache";
import * as auth from "@/lib/auth";
import { deleteBlogPost, deleteGithubProject, upsertBlogPost, upsertGithubProject } from "@/lib/db";
import { fetchRepoAsProject } from "@/lib/github";
import type { BlogPost } from "@/data/blogPosts";
import type { GithubProject } from "@/data/githubProjects";

/**
 * Server actions backing the admin page.
 *
 * Every action that reads or writes content calls `requireAdmin()` first.
 * Server actions are callable endpoints - hiding a button in the UI is not
 * access control, so the check has to live here, not in the component.
 */

export type ActionResult = { ok: boolean; error?: string };

function requireAdmin(): string | null {
  return auth.isAuthenticated() ? null : "Not signed in.";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Splits a comma-separated tag input into a clean list. */
function parseList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 12);
}

export async function loginAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const password = String(formData.get("password") ?? "");
  if (!password) return { ok: false, error: "Enter your password." };

  const error = auth.login(password);
  if (error) return { ok: false, error };

  revalidatePath("/admin");
  return { ok: true };
}

export async function logoutAction(): Promise<void> {
  auth.logout();
  revalidatePath("/admin");
}

export async function changePasswordAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const denied = requireAdmin();
  if (denied) return { ok: false, error: denied };

  const error = auth.changePassword(
    String(formData.get("currentPassword") ?? ""),
    String(formData.get("newPassword") ?? ""),
  );
  return error ? { ok: false, error } : { ok: true };
}

export async function saveBlogPostAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const denied = requireAdmin();
  if (denied) return { ok: false, error: denied };

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { ok: false, error: "Title is required." };

  const slug = slugify(String(formData.get("slug") ?? "") || title);
  if (!slug) return { ok: false, error: "Could not derive a slug from that title." };

  const coverImage = String(formData.get("coverImage") ?? "").trim() || "/blog/cover-1.svg";
  // next/image is configured for local files only; a remote URL would fail to
  // render, so reject it here with a clear message instead.
  if (!coverImage.startsWith("/")) {
    return { ok: false, error: "Cover image must be a local path, e.g. /blog/cover-1.svg" };
  }

  const publishedAt = String(formData.get("publishedAt") ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)) {
    return { ok: false, error: "Publish date must be in YYYY-MM-DD format." };
  }

  const readingMinutes = Number(formData.get("readingMinutes"));
  if (!Number.isFinite(readingMinutes) || readingMinutes < 1 || readingMinutes > 120) {
    return { ok: false, error: "Reading time must be between 1 and 120 minutes." };
  }

  const post: BlogPost = {
    slug,
    title,
    description: String(formData.get("description") ?? "").trim(),
    body: String(formData.get("body") ?? "").trim(),
    coverImage,
    coverAlt: String(formData.get("coverAlt") ?? "").trim() || `Cover image for ${title}`,
    tags: parseList(String(formData.get("tags") ?? "")),
    publishedAt,
    readingMinutes: Math.round(readingMinutes),
  };

  upsertBlogPost(post);
  revalidatePath("/blog");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteBlogPostAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const denied = requireAdmin();
  if (denied) return { ok: false, error: denied };

  const slug = String(formData.get("slug") ?? "");
  if (!slug) return { ok: false, error: "Missing post." };

  deleteBlogPost(slug);
  revalidatePath("/blog");
  revalidatePath("/admin");
  return { ok: true };
}

/**
 * Looks up a public repo on GitHub and returns the mapped fields for the admin
 * form to prefill. This does not save anything - the author reviews the values
 * (and writes "why I built it") before submitting.
 */
export async function fetchRepoAction(
  _prev: { ok: boolean; error?: string; project?: GithubProject },
  formData: FormData,
): Promise<{ ok: boolean; error?: string; project?: GithubProject }> {
  const denied = requireAdmin();
  if (denied) return { ok: false, error: denied };

  const url = String(formData.get("repoUrl") ?? "");
  if (!url.trim()) return { ok: false, error: "Paste a repository link first." };

  const result = await fetchRepoAsProject(url);
  return result.ok ? { ok: true, project: result.project } : { ok: false, error: result.error };
}

export async function saveGithubProjectAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const denied = requireAdmin();
  if (denied) return { ok: false, error: denied };

  const title = String(formData.get("title") ?? "").trim();
  const githubUrl = String(formData.get("githubUrl") ?? "").trim();
  if (!title) return { ok: false, error: "Title is required." };
  if (!githubUrl) return { ok: false, error: "GitHub URL is required." };

  const slug = slugify(String(formData.get("slug") ?? "") || title);
  if (!slug) return { ok: false, error: "Could not derive a slug from that title." };

  const project: GithubProject = {
    slug,
    title,
    description: String(formData.get("description") ?? "").trim(),
    whyBuilt: String(formData.get("whyBuilt") ?? "").trim(),
    techStack: parseList(String(formData.get("techStack") ?? "")),
    githubUrl,
    cloneCommand: String(formData.get("cloneCommand") ?? "").trim() || `git clone ${githubUrl}.git`,
  };

  upsertGithubProject(project);
  revalidatePath("/projects");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteGithubProjectAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const denied = requireAdmin();
  if (denied) return { ok: false, error: denied };

  const slug = String(formData.get("slug") ?? "");
  if (!slug) return { ok: false, error: "Missing project." };

  deleteGithubProject(slug);
  revalidatePath("/projects");
  revalidatePath("/admin");
  return { ok: true };
}
