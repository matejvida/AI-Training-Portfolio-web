import "server-only";
import path from "node:path";
import fs from "node:fs";
import Database from "better-sqlite3";
import { blogPostSeed, type BlogPost } from "@/data/blogPosts";
import { githubProjectSeed, type GithubProject } from "@/data/githubProjects";

/**
 * SQLite data layer for content that is pulled dynamically at request time:
 * blog posts and GitHub projects.
 *
 * Why SQLite: the site is a self-contained personal project that must run
 * locally with no external services, so a single file-backed database keeps
 * `npm run dev` a one-command start. The query functions below are the only
 * public surface - swapping in Postgres later means rewriting this file, not
 * the pages that call it.
 *
 * The database is created and seeded automatically on first access, so there
 * is no separate migration step to remember. `npm run db:reset` deletes the
 * file so the next request re-seeds it from `data/*.ts`.
 */

/**
 * `PORTFOLIO_DB_PATH` lets a run point at a different database file. The
 * end-to-end tests use it so they can create and delete content freely
 * without touching the database you develop and demo against.
 */
const DB_PATH = process.env.PORTFOLIO_DB_PATH
  ? path.resolve(process.env.PORTFOLIO_DB_PATH)
  : path.join(process.cwd(), "db", "portfolio.db");

let db: Database.Database | null = null;

/** Opens the database once per process, creating and seeding it if needed. */
function getDb(): Database.Database {
  if (db) return db;

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");

  migrate(db);
  seedIfEmpty(db);

  return db;
}

function migrate(database: Database.Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS blog_posts (
      slug            TEXT PRIMARY KEY,
      title           TEXT NOT NULL,
      description     TEXT NOT NULL,
      body            TEXT NOT NULL,
      cover_image     TEXT NOT NULL,
      cover_alt       TEXT NOT NULL,
      tags            TEXT NOT NULL, -- JSON array
      published_at    TEXT NOT NULL, -- ISO date (YYYY-MM-DD)
      reading_minutes INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS github_projects (
      slug          TEXT PRIMARY KEY,
      title         TEXT NOT NULL,
      description   TEXT NOT NULL,
      why_built     TEXT NOT NULL,
      tech_stack    TEXT NOT NULL, -- JSON array
      github_url    TEXT NOT NULL,
      clone_command TEXT NOT NULL,
      sort_order    INTEGER NOT NULL
    );

    -- Single-row table (id is pinned to 1) holding the admin password hash.
    CREATE TABLE IF NOT EXISTS admin_auth (
      id            INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      updated_at    TEXT NOT NULL
    );

    -- Stores the SHA-256 of each session token, never the token itself.
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
  `);
}

/**
 * Seeds each table only when it is empty, so restarting the app never
 * overwrites content that has been edited in the database.
 */
function seedIfEmpty(database: Database.Database): void {
  const blogCount = database.prepare("SELECT COUNT(*) AS n FROM blog_posts").get() as { n: number };
  if (blogCount.n === 0) {
    const insert = database.prepare(`
      INSERT INTO blog_posts
        (slug, title, description, body, cover_image, cover_alt, tags, published_at, reading_minutes)
      VALUES
        (@slug, @title, @description, @body, @coverImage, @coverAlt, @tags, @publishedAt, @readingMinutes)
    `);
    const insertAll = database.transaction((posts: BlogPost[]) => {
      for (const post of posts) {
        insert.run({ ...post, tags: JSON.stringify(post.tags) });
      }
    });
    insertAll(blogPostSeed);
  }

  const projectCount = database.prepare("SELECT COUNT(*) AS n FROM github_projects").get() as { n: number };
  if (projectCount.n === 0) {
    const insert = database.prepare(`
      INSERT INTO github_projects
        (slug, title, description, why_built, tech_stack, github_url, clone_command, sort_order)
      VALUES
        (@slug, @title, @description, @whyBuilt, @techStack, @githubUrl, @cloneCommand, @sortOrder)
    `);
    const insertAll = database.transaction((projects: GithubProject[]) => {
      projects.forEach((project, index) => {
        insert.run({
          ...project,
          techStack: JSON.stringify(project.techStack),
          sortOrder: index,
        });
      });
    });
    insertAll(githubProjectSeed);
  }
}

type BlogPostRow = {
  slug: string;
  title: string;
  description: string;
  body: string;
  cover_image: string;
  cover_alt: string;
  tags: string;
  published_at: string;
  reading_minutes: number;
};

type GithubProjectRow = {
  slug: string;
  title: string;
  description: string;
  why_built: string;
  tech_stack: string;
  github_url: string;
  clone_command: string;
};

/** All blog posts, newest first. */
export function getBlogPosts(): BlogPost[] {
  const rows = getDb().prepare("SELECT * FROM blog_posts ORDER BY published_at DESC").all() as BlogPostRow[];

  return rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    description: row.description,
    body: row.body,
    coverImage: row.cover_image,
    coverAlt: row.cover_alt,
    tags: JSON.parse(row.tags) as string[],
    publishedAt: row.published_at,
    readingMinutes: row.reading_minutes,
  }));
}

/** All GitHub projects, in their configured display order. */
export function getGithubProjects(): GithubProject[] {
  const rows = getDb()
    .prepare("SELECT * FROM github_projects ORDER BY sort_order ASC")
    .all() as GithubProjectRow[];

  return rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    description: row.description,
    whyBuilt: row.why_built,
    techStack: JSON.parse(row.tech_stack) as string[],
    githubUrl: row.github_url,
    cloneCommand: row.clone_command,
  }));
}

/* ------------------------------------------------------------------ *
 * Admin writes
 *
 * Called only from server actions that have already verified an admin
 * session (see lib/auth.ts). These functions do not check authorization
 * themselves - keep that check at the action boundary.
 * ------------------------------------------------------------------ */

/** Inserts a post, or replaces the existing one with the same slug. */
export function upsertBlogPost(post: BlogPost): void {
  getDb()
    .prepare(
      `INSERT INTO blog_posts
         (slug, title, description, body, cover_image, cover_alt, tags, published_at, reading_minutes)
       VALUES
         (@slug, @title, @description, @body, @coverImage, @coverAlt, @tags, @publishedAt, @readingMinutes)
       ON CONFLICT(slug) DO UPDATE SET
         title           = excluded.title,
         description     = excluded.description,
         body            = excluded.body,
         cover_image     = excluded.cover_image,
         cover_alt       = excluded.cover_alt,
         tags            = excluded.tags,
         published_at    = excluded.published_at,
         reading_minutes = excluded.reading_minutes`,
    )
    .run({ ...post, tags: JSON.stringify(post.tags) });
}

export function deleteBlogPost(slug: string): void {
  getDb().prepare("DELETE FROM blog_posts WHERE slug = ?").run(slug);
}

/** Inserts a project, or replaces the existing one with the same slug. */
export function upsertGithubProject(project: GithubProject): void {
  const db = getDb();
  const next = db.prepare("SELECT COALESCE(MAX(sort_order) + 1, 0) AS n FROM github_projects").get() as {
    n: number;
  };

  db.prepare(
    `INSERT INTO github_projects
       (slug, title, description, why_built, tech_stack, github_url, clone_command, sort_order)
     VALUES
       (@slug, @title, @description, @whyBuilt, @techStack, @githubUrl, @cloneCommand, @sortOrder)
     ON CONFLICT(slug) DO UPDATE SET
       title         = excluded.title,
       description   = excluded.description,
       why_built     = excluded.why_built,
       tech_stack    = excluded.tech_stack,
       github_url    = excluded.github_url,
       clone_command = excluded.clone_command`,
  ).run({
    ...project,
    techStack: JSON.stringify(project.techStack),
    sortOrder: next.n,
  });
}

export function deleteGithubProject(slug: string): void {
  getDb().prepare("DELETE FROM github_projects WHERE slug = ?").run(slug);
}

/* ------------------------------------------------------------------ *
 * Admin auth storage (see lib/auth.ts for the hashing and session logic)
 * ------------------------------------------------------------------ */

export function getAdminPasswordHash(): string | null {
  const row = getDb().prepare("SELECT password_hash FROM admin_auth WHERE id = 1").get() as
    { password_hash: string } | undefined;
  return row?.password_hash ?? null;
}

export function setAdminPasswordHash(hash: string): void {
  getDb()
    .prepare(
      `INSERT INTO admin_auth (id, password_hash, updated_at)
       VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET password_hash = excluded.password_hash, updated_at = excluded.updated_at`,
    )
    .run(hash, new Date().toISOString());
}

export function createAdminSession(tokenHash: string, expiresAt: string): void {
  getDb()
    .prepare("INSERT INTO admin_sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)")
    .run(tokenHash, new Date().toISOString(), expiresAt);
}

export function isAdminSessionValid(tokenHash: string, nowIso: string): boolean {
  const row = getDb()
    .prepare("SELECT 1 AS ok FROM admin_sessions WHERE token_hash = ? AND expires_at > ?")
    .get(tokenHash, nowIso) as { ok: number } | undefined;
  return row !== undefined;
}

export function deleteAdminSession(tokenHash: string): void {
  getDb().prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(tokenHash);
}

export function deleteExpiredAdminSessions(): void {
  getDb().prepare("DELETE FROM admin_sessions WHERE expires_at <= ?").run(new Date().toISOString());
}
