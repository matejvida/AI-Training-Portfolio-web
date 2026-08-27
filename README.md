# Matej Vida - Portfolio Site

A portfolio site built with [Next.js](https://nextjs.org/), TypeScript, and Tailwind CSS. It has three pages, switched via an animated top nav:

- **CV** (`/`) - a one-page resume with a fixed left-hand section menu, presenting background, career history, notable projects, skills, and a contact form.
- **GitHub** (`/projects`) - a grid of GitHub repositories with descriptions, the reasoning behind each one, and clone instructions.
- **Blog** (`/blog`) - blog posts with cover images, each navigable from a left-hand sidebar in the same way as the CV page.

Blog posts and GitHub projects are stored in a SQLite database and read on each request (see [Content database](#content-database)). A floating AI chat widget (bottom-right, on every page) answers visitor questions grounded in the CV and GitHub project data.

## Prerequisites

- [Node.js](https://nodejs.org/) 18.18 or later (Node 20 recommended)
- npm 9 or later (bundled with Node)

Check your versions:

```bash
node -v
npm -v
```

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the local development server:

   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

The page hot-reloads as you edit files under `app/`, `components/`, or `data/`.

## Available scripts

| Command            | Description                                               |
| ------------------ | --------------------------------------------------------- |
| `npm run dev`      | Start the local development server                        |
| `npm run build`    | Create an optimized production build                      |
| `npm run start`    | Serve the production build (run `build` first)            |
| `npm run lint`     | Run ESLint over the project                               |
| `npm run format`   | Format all files with Prettier                            |
| `npm run db:reset` | Delete the local database so it re-seeds from `data/*.ts` |

## Project structure

```
app/                  Next.js App Router: pages, layout, global styles, API routes
  page.tsx             The CV page ("/")
  projects/page.tsx    The GitHub projects page ("/projects")
  blog/page.tsx        The blog ("/blog")
  api/contact/         Contact form submission endpoint
  api/chat/            AI chat widget endpoint (calls the Anthropic API)
components/
  sections/            One section component per CV section (About, Career, ...)
  ui/                  Small, reusable presentational components
  TopNav.tsx           Top bar for switching between the three pages
  PageTransition.tsx   Crossfade animation between pages
  SectionSidebar.tsx   Shared in-page section nav (used by the CV and blog)
  Sidebar.tsx          The CV page's section menu (wraps SectionSidebar)
  BlogSidebar.tsx      The blog's post menu (wraps SectionSidebar)
  GithubRepoCard.tsx   One repo card on the GitHub projects page
  BlogPostCard.tsx     One post on the blog
  BackgroundBlobs.tsx  Decorative animated background (rendered once, site-wide)
  ChatWidget.tsx       Floating "ask about the CV" chat button + panel (site-wide)
data/                  Page content as typed data; also the seed data for the database
lib/
  db.ts                SQLite access layer (blog posts + GitHub projects)
  sections.ts          CV section ids/labels
  useActiveSection.ts  Scroll-spy hook powering the sidebars
  cvContext.ts         Builds the chat assistant's system prompt
db/                    Generated SQLite database (gitignored, created on first run)
public/blog/           Blog cover images
docs/                  Additional documentation (coding standards)
private/               Source CV/LinkedIn PDFs (gitignored - contains personal data)
```

## Editing content

Content lives in `data/*.ts`, separate from the components that render it. There are two kinds:

**Rendered directly from the file** - edit and the page updates immediately in dev mode:

- `data/profile.ts` - name, tagline, bio, contact details, availability
- `data/experience.ts` - career timeline, education, certifications
- `data/projects.ts` - notable client/work projects (shown on the CV page)
- `data/skills.ts` - skill groups, deliverables, and value proposition

**Database-backed** (these files are the _seed_ data - see [Content database](#content-database)):

- `data/githubProjects.ts` - GitHub repositories shown on `/projects` - **currently 5 placeholder entries**
- `data/blogPosts.ts` - blog posts shown on `/blog` - **currently 5 placeholder entries**

For the database-backed content, editing the file alone is not enough once the database exists: run `npm run db:reset` to drop it and re-seed from the updated file.

## Content database

Blog posts and GitHub projects are stored in a [SQLite](https://www.sqlite.org/) database (`db/portfolio.db`) and read on every request, so the pages reflect the current database contents without a rebuild.

- **It sets itself up.** On first access the app creates the `db/` directory, creates the tables, and seeds them from `data/blogPosts.ts` and `data/githubProjects.ts`. There is no migration step to run before `npm run dev`.
- **Re-seeding is opt-in.** Seeding only happens when a table is empty, so restarting the app never overwrites content you have edited in the database. To start over, run `npm run db:reset`.
- **The database file is gitignored** - it is generated, and the seed files in `data/` are the version-controlled source of truth.
- **All access goes through `lib/db.ts`.** If you outgrow SQLite (e.g. you want to edit posts from a hosted admin UI), swapping in Postgres means rewriting that one file - the pages call `getBlogPosts()` / `getGithubProjects()` and don't know what's behind them.

### Deploying with the database

SQLite writes to the local filesystem, which works on a VPS or any container with a persistent disk, but **not on read-only or ephemeral serverless filesystems** (e.g. Vercel), where the seeded file would reset on every cold start. For those platforms, either point `lib/db.ts` at a hosted database (Postgres, Turso/libSQL) or pre-build the SQLite file and ship it read-only.

## Wiring up the contact form

The contact form posts to `app/api/contact/route.ts`, which validates the input and logs the submission to the server console. It does **not** send a real email out of the box. To make it fully functional, pick an email provider and update that route, for example:

- [Resend](https://resend.com/docs/send-with-nextjs) - simplest option for Next.js
- Nodemailer with an SMTP account

Store any API keys in a `.env.local` file (never commit it - it's already gitignored) and read them with `process.env` inside the route handler.

## Setting up the AI chat widget

The floating chat button (bottom-right, on every page) answers visitor questions using the CV content from `data/*.ts` plus the GitHub projects read from the database (see `lib/cvContext.ts`, which builds the AI's system prompt) via the Anthropic API. Blog posts are deliberately left out of the assistant's context - it's scoped to professional background questions.

1. Get an API key at [console.anthropic.com](https://console.anthropic.com/).
2. Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

3. Set `ANTHROPIC_API_KEY` in `.env.local` to your key.
4. Restart `npm run dev`.

Without a key set, the widget still renders but replies with a short message explaining it isn't configured yet - the rest of the site is unaffected. Each question sent through the widget makes a real, billed API call to Anthropic on your account.

## Deploying

This is a standard Next.js app and can be deployed to any platform that supports Node.js (a VPS or container with `npm run build && npm run start`, Netlify, Vercel, etc.). Two things to set up on the host:

- Set `ANTHROPIC_API_KEY` if you want the chat widget to work in production. Nothing else needs an environment variable.
- Give the app a **persistent writable disk** for the SQLite database, or switch `lib/db.ts` to a hosted database - see [Deploying with the database](#deploying-with-the-database) above.

## Documentation for contributors and AI assistants

- [`docs/CODING_STANDARDS.md`](docs/CODING_STANDARDS.md) - code style and conventions used in this repo
- [`CLAUDE.md`](CLAUDE.md) - project context for AI coding assistants (Claude Code and similar tools)
- [`CONTRIBUTING.md`](CONTRIBUTING.md) - how to make changes to this project
