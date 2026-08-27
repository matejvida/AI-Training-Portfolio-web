# Matej Vida - Portfolio Site

A portfolio site built with [Next.js](https://nextjs.org/), TypeScript, and Tailwind CSS. It has two pages, switched via an animated top nav:

- **CV** (`/`) - a one-page resume with a fixed left-hand section menu, presenting background, career history, notable projects, skills, and a contact form.
- **GitHub** (`/projects`) - a grid of GitHub repositories with descriptions, the reasoning behind each one, and clone instructions.

A floating AI chat widget (bottom-right, on both pages) answers visitor questions grounded in the CV and GitHub project data.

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

| Command          | Description                                    |
| ---------------- | ---------------------------------------------- |
| `npm run dev`    | Start the local development server             |
| `npm run build`  | Create an optimized production build           |
| `npm run start`  | Serve the production build (run `build` first) |
| `npm run lint`   | Run ESLint over the project                    |
| `npm run format` | Format all files with Prettier                 |

## Project structure

```
app/                  Next.js App Router: pages, layout, global styles, API routes
  page.tsx             The CV page ("/")
  projects/page.tsx    The GitHub projects page ("/projects")
  api/contact/         Contact form submission endpoint
  api/chat/            AI chat widget endpoint (calls the Anthropic API)
components/
  sections/            One section component per CV section (About, Career, ...)
  ui/                  Small, reusable presentational components
  TopNav.tsx           Top bar for switching between the CV and GitHub pages
  PageTransition.tsx   Crossfade animation between the two pages
  Sidebar.tsx          Left-hand section menu (CV page only)
  GithubRepoCard.tsx   One repo card on the GitHub projects page
  BackgroundBlobs.tsx  Decorative animated background (rendered once, site-wide)
  ChatWidget.tsx       Floating "ask about the CV" chat button + panel (site-wide)
data/                  All page content as typed data (edit these to update the site)
lib/                   Shared hooks, section configuration, and the chat system prompt
docs/                  Additional documentation (coding standards)
private/               Source CV/LinkedIn PDFs (gitignored - contains personal data)
```

## Editing content

All page copy lives in `data/*.ts`, separate from the components that render it:

- `data/profile.ts` - name, tagline, bio, contact details, availability
- `data/experience.ts` - career timeline, education, certifications
- `data/projects.ts` - notable client/work projects (shown on the CV page)
- `data/skills.ts` - skill groups, deliverables, and value proposition
- `data/githubProjects.ts` - GitHub repositories (shown on the `/projects` page) - **currently 5 placeholder entries**; replace each `title`, `description`, `whyBuilt`, `techStack`, `githubUrl`, and `cloneCommand` with a real repository

Update these files and the page will reflect the changes immediately in dev mode.

## Wiring up the contact form

The contact form posts to `app/api/contact/route.ts`, which validates the input and logs the submission to the server console. It does **not** send a real email out of the box. To make it fully functional, pick an email provider and update that route, for example:

- [Resend](https://resend.com/docs/send-with-nextjs) - simplest option for Next.js
- Nodemailer with an SMTP account

Store any API keys in a `.env.local` file (never commit it - it's already gitignored) and read them with `process.env` inside the route handler.

## Setting up the AI chat widget

The floating chat button (bottom-right, on both pages) answers visitor questions using the same data shown on the site - CV content and GitHub projects alike (see `lib/cvContext.ts`, which builds the AI's system prompt from `data/*.ts`) via the Anthropic API.

1. Get an API key at [console.anthropic.com](https://console.anthropic.com/).
2. Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

3. Set `ANTHROPIC_API_KEY` in `.env.local` to your key.
4. Restart `npm run dev`.

Without a key set, the widget still renders but replies with a short message explaining it isn't configured yet - the rest of the site is unaffected. Each question sent through the widget makes a real, billed API call to Anthropic on your account.

## Deploying

This is a standard Next.js app and can be deployed to any platform that supports Node.js (Vercel, Netlify, a VPS with `npm run build && npm run start`, etc.). Set `ANTHROPIC_API_KEY` as an environment variable on your host if you want the chat widget to work in production; no environment variables are required otherwise.

## Documentation for contributors and AI assistants

- [`docs/CODING_STANDARDS.md`](docs/CODING_STANDARDS.md) - code style and conventions used in this repo
- [`CLAUDE.md`](CLAUDE.md) - project context for AI coding assistants (Claude Code and similar tools)
- [`CONTRIBUTING.md`](CONTRIBUTING.md) - how to make changes to this project
