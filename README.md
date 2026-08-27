# Matej Vida - Portfolio Site

A one-page portfolio site built with [Next.js](https://nextjs.org/), TypeScript, and Tailwind CSS. It presents Matej Vida's background, career history, notable projects, skills, and a contact form, with a fixed left-hand navigation menu for jumping between sections.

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
  api/contact/         Contact form submission endpoint
components/
  sections/            One section component per page section (About, Career, ...)
  ui/                  Small, reusable presentational components
  Sidebar.tsx          Left-hand navigation menu
  BackgroundBlobs.tsx  Decorative animated background
data/                  All page content as typed data (edit these to update the site)
lib/                   Shared hooks and section configuration
docs/                  Additional documentation (coding standards)
private/               Source CV/LinkedIn PDFs (gitignored - contains personal data)
```

## Editing content

All page copy lives in `data/*.ts`, separate from the components that render it:

- `data/profile.ts` - name, tagline, bio, contact details, availability
- `data/experience.ts` - career timeline, education, certifications
- `data/projects.ts` - notable projects
- `data/skills.ts` - skill groups, deliverables, and value proposition

Update these files and the page will reflect the changes immediately in dev mode.

## Wiring up the contact form

The contact form posts to `app/api/contact/route.ts`, which validates the input and logs the submission to the server console. It does **not** send a real email out of the box. To make it fully functional, pick an email provider and update that route, for example:

- [Resend](https://resend.com/docs/send-with-nextjs) - simplest option for Next.js
- Nodemailer with an SMTP account

Store any API keys in a `.env.local` file (never commit it - it's already gitignored) and read them with `process.env` inside the route handler.

## Deploying

This is a standard Next.js app and can be deployed to any platform that supports Node.js (Vercel, Netlify, a VPS with `npm run build && npm run start`, etc.). No environment variables are required unless you wire up the contact form to a real email provider.

## Documentation for contributors and AI assistants

- [`docs/CODING_STANDARDS.md`](docs/CODING_STANDARDS.md) - code style and conventions used in this repo
- [`CLAUDE.md`](CLAUDE.md) - project context for AI coding assistants (Claude Code and similar tools)
- [`CONTRIBUTING.md`](CONTRIBUTING.md) - how to make changes to this project
