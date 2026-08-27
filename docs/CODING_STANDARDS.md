# Coding Standards

Conventions for this repository. Keep changes consistent with these rules so the codebase stays simple and predictable.

## General

- Keep it simple: this is a one-page marketing/portfolio site, not an application. Avoid adding state management libraries, routing beyond the App Router, or backend services unless a section genuinely needs one.
- Prefer editing an existing file over creating a new one. Only split a component out when it is reused or a single file grows unwieldy (roughly 150+ lines).
- No dead code, no commented-out blocks, no TODOs left in committed code - open an issue or just do it.

## TypeScript

- `strict` mode is on (see `tsconfig.json`) - do not disable it or use `any` to work around a type error. Fix the type instead.
- Export explicit types for shared data shapes (see `data/*.ts` for the pattern: a typed array plus an exported `type`).
- Use the `@/` path alias (configured in `tsconfig.json`) for imports from the project root instead of relative `../../..` paths.

## React / Next.js

- This project uses the **App Router** (`app/`). Server Components are the default; add `"use client"` only when a component needs hooks, browser APIs, or event handlers (see `components/Sidebar.tsx` or any section with animation for examples).
- Page content (copy, links, dates) belongs in `data/*.ts`, not hardcoded inside components. Components should read from `data/` and render it.
- One section of the page = one component under `components/sections/`. Each section owns its `id` (used for anchor navigation) matching the ids declared in `lib/sections.ts`.

## Styling

- Tailwind CSS utility classes only - no CSS modules or styled-components. Shared, non-trivial styles (e.g. the glass-card effect) go in `app/globals.css` as a small utility class.
- Follow the existing color tokens defined in `tailwind.config.ts` (`base`, `accent`, `violet`) rather than introducing new arbitrary colors.
- Keep the design consistent: dark background, cyan/violet accents, monospace for labels/eyebrows, sans-serif for body copy.

## Animation

- Use [Framer Motion](https://www.framer.com/motion/) for animation, already a dependency.
- Use `whileInView` (not `animate`) for content further down the page so it animates in as the user scrolls, and set `viewport={{ once: true }}` so it doesn't replay on every scroll up/down.
- Keep animations subtle (short durations, small offsets) - this is a professional portfolio, not a motion showcase.

## Comments

- Write comments only to explain _why_, not _what_. Well-named variables and functions should make the "what" obvious.
- A short file-level comment explaining the purpose of a `data/*.ts` file or a non-obvious API route is welcome; narrating component JSX line by line is not.

## Formatting and linting

Before committing, run:

```bash
npm run lint
npm run format
```

Both should pass with no errors.
