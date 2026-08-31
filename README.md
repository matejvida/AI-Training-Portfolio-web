# Matej Vida - Portfolio Site

A portfolio site built with [Next.js](https://nextjs.org/), TypeScript, and Tailwind CSS. A fixed top nav and bottom footer frame the page, with content scrolling between them. Three pages, switched via the top nav:

- **CV** (`/`) - a one-page resume with a fixed left-hand section menu, presenting background, career history, notable projects, skills, and a contact form.
- **GitHub** (`/projects`) - GitHub repositories with descriptions, the reasoning behind each one, and clone instructions, navigable from a left-hand sidebar.
- **Blog** (`/blog`) - blog posts with cover images, each navigable from a left-hand sidebar in the same way as the CV page.

Blog posts and GitHub projects are stored in a SQLite database and read on each request (see [Content database](#content-database)), and managed through a password-protected [admin area](#admin-area) at `/admin`. A floating AI chat widget (bottom-right, on every page) answers visitor questions grounded in the CV, GitHub project, and blog data.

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

| Command                | Description                                               |
| ---------------------- | --------------------------------------------------------- |
| `npm run dev`          | Start the local development server                        |
| `npm run build`        | Create an optimized production build                      |
| `npm run start`        | Serve the production build (run `build` first)            |
| `npm run lint`         | Run ESLint over the project                               |
| `npm run format`       | Format all files with Prettier                            |
| `npm run db:reset`     | Delete the local database so it re-seeds from `data/*.ts` |
| `npm test`             | Run the end-to-end test suite (Playwright)                |
| `npm run test:ui`      | Run the suite in Playwright's interactive UI mode         |
| `npm run test:offline` | Run the suite, skipping tests that call the GitHub API    |
| `npm run test:report`  | Open the HTML report from the last run                    |

## Project structure

```
app/                  Next.js App Router: pages, layout, global styles, API routes
  page.tsx             The CV page ("/")
  projects/page.tsx    The GitHub projects page ("/projects")
  blog/page.tsx        The blog ("/blog")
  admin/               Password-protected admin area ("/admin") + its server actions
  api/contact/         Contact form submission endpoint
  api/chat/            AI chat widget endpoint (calls the Anthropic API)
components/
  sections/            One section component per CV section (About, Career, ...)
  ui/                  Small, reusable presentational components
  TopNav.tsx           Top bar for the three public pages (hidden on /admin)
  SiteFooter.tsx       Fixed bottom bar (hidden on /admin)
  PageTransition.tsx   Enter animation between pages
  SectionSidebar.tsx   Shared in-page section nav (used by all three pages)
  Sidebar.tsx          The CV page's section menu (wraps SectionSidebar)
  SidebarFooter.tsx    Contact/admin links pinned to the bottom of every rail
  ProjectsSidebar.tsx  The GitHub page's repository menu (wraps SectionSidebar)
  BlogSidebar.tsx      The blog's post menu (wraps SectionSidebar)
  GithubRepoCard.tsx   One repo card on the GitHub projects page
  BlogPostCard.tsx     One post on the blog
  BackgroundBlobs.tsx  Decorative animated background (rendered once, site-wide)
  ChatWidget.tsx       Floating "ask about the CV" chat button + panel (site-wide)
data/                  Page content as typed data; also the seed data for the database
lib/
  db.ts                SQLite access layer (blog posts + GitHub projects)
  auth.ts              Admin password hashing and session handling
  github.ts            Fetches public repo metadata from the GitHub API
  sections.ts          CV section ids/labels
  useActiveSection.ts  Scroll-spy hook powering the sidebars
  cvContext.ts         Builds the chat assistant's system prompt
tests/e2e/             Playwright end-to-end suite
  helpers/             Animation-aware visibility assertions and admin helpers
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

For the database-backed content the easiest route is the [admin area](#admin-area) at `/admin`, which writes to the database directly. Editing these seed files only affects a _fresh_ database: once one exists, run `npm run db:reset` to drop it and re-seed from the updated files (this also clears the admin password and all sessions).

## Content database

Blog posts and GitHub projects are stored in a [SQLite](https://www.sqlite.org/) database (`db/portfolio.db`) and read on every request, so the pages reflect the current database contents without a rebuild.

- **It sets itself up.** On first access the app creates the `db/` directory, creates the tables, and seeds them from `data/blogPosts.ts` and `data/githubProjects.ts`. There is no migration step to run before `npm run dev`.
- **Re-seeding is opt-in.** Seeding only happens when a table is empty, so restarting the app never overwrites content you have edited in the database. To start over, run `npm run db:reset`.
- **The database file is gitignored** - it is generated, and the seed files in `data/` are the version-controlled source of truth.
- **All access goes through `lib/db.ts`.** If you outgrow SQLite (e.g. you want to edit posts from a hosted admin UI), swapping in Postgres means rewriting that one file - the pages call `getBlogPosts()` / `getGithubProjects()` and don't know what's behind them.

## Admin area

`/admin` is a password-protected page for managing blog posts and GitHub projects without editing files. It is marked `noindex`, and is reachable from the shield icon in the CV page's sidebar footer (next to the LinkedIn icon).

The site's top navigation is hidden here - the admin area is a private tool, not a fourth page of the site. Both the sign-in screen and the dashboard carry their own link back to the main page instead.

> **Before going live:** that sidebar link makes the admin area publicly discoverable, so the password becomes the only thing protecting it. It was added for demoing - remove it from `components/Sidebar.tsx` if you'd rather keep the admin area unadvertised, and replace the demo password (see below).

### First-time setup

A local `.env.local` (gitignored, never committed) is already set up with a short **demo password** so you can try the admin area straight away - open that file to see it.

> **This is a throwaway demo credential.** Replace it with a long, unique password before deploying anywhere public, and don't copy the demo value into a deployed environment. The password is deliberately not written into any committed file, so that cloning or publishing this repo never hands someone a working login.

To set your own:

1. Put it in `.env.local`:

   ```bash
   ADMIN_PASSWORD='choose-a-long-unique-password'
   ```

2. Delete any existing database (`npm run db:reset`) if you have already signed in once - the stored hash takes priority over the env var.
3. Restart the server and open [http://localhost:3000/admin](http://localhost:3000/admin).
4. Sign in. On that first sign-in the password is hashed into the database, and **the database becomes authoritative** - changing `ADMIN_PASSWORD` afterwards has no effect. Change it from the admin page's Password tab instead.

Without `ADMIN_PASSWORD` set, the admin page stays locked and says so, rather than being open to whoever finds it.

### What you can do there

- **Blog posts** - create, edit, and delete posts. The slug is derived from the title unless you set one. Cover images must be local paths under `public/` (e.g. `/blog/cover-1.svg`), because `next/image` is not configured for remote hosts.
- **GitHub repos** - paste a **public** repository link and press **Fetch**: the title, description, tech stack (language + topics), URL, and clone command are pulled from the GitHub API and filled into the form. Review them, add _why you built it_ (GitHub can't know that), and save. You can also add or edit projects entirely by hand.
- **Password** - change the admin password.

Changes are written straight to the database, so they appear on `/blog` and `/projects` immediately.

### How the login is protected

- The password is stored only as a **scrypt hash** with a random salt - never in plaintext - and verified in constant time.
- The session cookie holds a random 32-byte token; the database stores only its SHA-256, so a leaked database cannot be used to forge a session. The cookie is `httpOnly` and `sameSite=lax` (and `secure` in production), and expires after 8 hours.
- Failed logins are throttled (8 attempts per 15 minutes, per server process).
- **Every** admin action re-checks the session on the server. Hiding a button in the UI is not access control, so the check lives in the server actions, not the components.
- **There is no back door into the interface.** The page checks the session before it loads any content, so a direct URL, a prefetched RSC payload, a fabricated cookie, and a replayed cookie from a signed-out session all get the login form and nothing else. Signing out deletes the session server-side, so a copied token stops working immediately. Each of these is covered by `tests/e2e/security.spec.ts`.

If you deploy this publicly, use a long unique password and serve the site over HTTPS - the session cookie is only marked `secure` when `NODE_ENV=production`.

### Deploying with the database

SQLite writes to the local filesystem, which works on a VPS or any container with a persistent disk, but **not on read-only or ephemeral serverless filesystems** (e.g. Vercel), where the seeded file would reset on every cold start. For those platforms, either point `lib/db.ts` at a hosted database (Postgres, Turso/libSQL) or pre-build the SQLite file and ship it read-only.

## Wiring up the contact form

The contact form posts to `app/api/contact/route.ts`, which validates the input and logs the submission to the server console. It does **not** send a real email out of the box. To make it fully functional, pick an email provider and update that route, for example:

- [Resend](https://resend.com/docs/send-with-nextjs) - simplest option for Next.js
- Nodemailer with an SMTP account

Store any API keys in a `.env.local` file (never commit it - it's already gitignored) and read them with `process.env` inside the route handler.

## Setting up the AI chat widget

The floating chat button (bottom-right, on every page) answers visitor questions using the CV content from `data/*.ts` plus the GitHub projects and blog posts read from the database (see `lib/cvContext.ts`, which builds the AI's system prompt) via the Anthropic API.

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

- Set `ANTHROPIC_API_KEY` if you want the chat widget to work in production, and `ADMIN_PASSWORD` to unlock `/admin`. `GITHUB_TOKEN` is optional (it only raises the GitHub API rate limit).
- Serve over HTTPS. The admin session cookie is only marked `secure` when `NODE_ENV=production`, and sending it over plain HTTP would expose it.
- Give the app a **persistent writable disk** for the SQLite database, or switch `lib/db.ts` to a hosted database - see [Deploying with the database](#deploying-with-the-database) above.

## Testing

The site is covered by an end-to-end [Playwright](https://playwright.dev/) suite (88 tests, ~2 minutes):

```bash
npm test                # run everything
npm run test:ui         # interactive runner, good for debugging a failure
npm run test:offline    # skip the tests that call the real GitHub API
npm run test:report     # open the HTML report from the last run
```

The first run downloads a browser (`npx playwright install chromium`) if you don't have one.

### What it covers

- **Every page** (`/`, `/projects`, `/blog`, `/admin`) - each section, and every job, school, certification, project, skill and blog post asserted against the same `data/*.ts` the site renders from, so adding content extends the coverage rather than leaving a gap.
- **The fixed frame** - that the top bar and bottom footer stay pinned while content scrolls between them, that the sidebar spans exactly that band, and that nothing is left trapped behind the footer at the bottom of a page.
- **The section sidebars** - on all three public pages: that they list every entry, scroll the right thing into view, mark the current one, stay fixed while the page scrolls **and after navigating between pages**, pin their footer to the bottom, and scroll internally only when they have more entries than fit.
- **Navigation** - every ordered pair of pages, the sidebar admin link, browser back/forward, rapid clicking, re-clicking the current page, and that the top nav is hidden on `/admin` where the return link takes its place.
- **Animations** - that content is actually _opaque_ once animations settle, not merely present (see below).
- **The admin area** - login, logout, session hardening, password change, blog and project create/edit/delete verified through to the public pages, GitHub import, and input validation.
- **Security** - that the admin interface cannot be reached without a session by any route (direct URL, prefetched RSC payload, fabricated cookie, replayed post-logout cookie), that admin server actions refuse an unauthenticated caller and leave data untouched, and that repeated failed logins are throttled.
- **Responsive layout** - mobile and tablet widths, the collapsible menus, no horizontal scrolling, and that the floating chat button doesn't cover content.
- **API routes** - `/api/chat` and `/api/contact` request validation and error handling.

### How it stays isolated

The suite runs its own production build on port 3100 with its own environment, so it never touches the database or password you develop with:

- `PORTFOLIO_DB_PATH` points at a throwaway `db/e2e-test.db`, deleted before every run so content assertions start from known seed data.
- `ADMIN_PASSWORD` is a fixed test value; explicitly-passed environment variables take precedence over `.env.local`.
- `ANTHROPIC_API_KEY` is blanked, so the chat widget takes its deterministic "not configured" path and the suite never makes billed API calls.

Tests share one database and one server process, so they run in a single worker, in three ordered stages: read-only page specs first, then the admin specs that write, then the security specs last (the rate-limit test deliberately locks the login for the rest of the run).

### A note on "visible"

Playwright's `toBeVisible()` only checks that an element is in the layout - **an element at `opacity: 0` passes it**. This site animates opacity everywhere, and has already shipped a bug where every page was left permanently transparent, which `toBeVisible()` would not have caught. `tests/e2e/helpers/visibility.ts` therefore provides `expectFullyVisible()`, which also asserts the element's effective opacity (its own, multiplied through its ancestors) reaches 1. Prefer it over `toBeVisible()` for anything that animates.

## Documentation for contributors and AI assistants

- [`docs/CODING_STANDARDS.md`](docs/CODING_STANDARDS.md) - code style and conventions used in this repo
- [`CLAUDE.md`](CLAUDE.md) - project context for AI coding assistants (Claude Code and similar tools)
- [`CONTRIBUTING.md`](CONTRIBUTING.md) - how to make changes to this project
