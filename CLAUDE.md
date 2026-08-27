# Project context for AI assistants

This file orients AI coding assistants (Claude Code and similar tools) working in this repository. Read this before making changes.

## What this project is

A personal portfolio site for Matej Vida (Technical Project Manager / Engineering Leader), built to be run locally or deployed as a static-friendly Next.js app. It has two pages - `/` (a one-page CV) and `/projects` (GitHub repositories) - switched via a top nav with an animated transition. It is intentionally small and simple - resist the urge to add architecture it doesn't need.

## Stack

- Next.js 14 (App Router), TypeScript, React 18
- Tailwind CSS for styling
- Framer Motion for scroll/entry animations
- lucide-react for icons
- `@anthropic-ai/sdk`, used only by the chat widget's API route to call the Anthropic API
- No database, no auth; the Anthropic API is the one external service, and only the chat widget depends on it - the rest of the site works without it

## Where things live

- `data/*.ts` - **all page content**. If asked to update copy, dates, projects, skills, or contact info, edit here, not inside components.
- `app/page.tsx` - the CV page (`/`). Renders `Sidebar` + the CV section components.
- `app/projects/page.tsx` - the GitHub projects page (`/projects`). Renders `GithubRepoCard` for each entry in `data/githubProjects.ts`.
- `components/TopNav.tsx` - the site-wide top bar with the two page tabs (CV / GitHub). Lives in `app/layout.tsx`, so it renders on every page.
- `components/PageTransition.tsx` - wraps `{children}` in `app/layout.tsx`; keys a Framer Motion `AnimatePresence` on `usePathname()` to crossfade between the CV and GitHub pages. This is _page_-level transition, distinct from the `whileInView` scroll animations used inside sections.
- `components/sections/*.tsx` - one file per CV section, each rendering an `id` matching `lib/sections.ts`.
- `components/Sidebar.tsx` - the CV page's left-hand section nav; tracks the active section via `lib/useActiveSection.ts` (IntersectionObserver). Only rendered on `/`, not on `/projects`.
- `components/GithubRepoCard.tsx` - one repo card (title, description, why-built, tech tags, copyable clone command) on the GitHub projects page.
- `app/api/contact/route.ts` - contact form handler. Currently validates and logs only; see README "Wiring up the contact form" before assuming it sends real email.
- `components/ChatWidget.tsx` - the floating bottom-right chat button and panel, rendered globally in `app/layout.tsx` (visible on both pages). Client component; keeps its own message state and calls `app/api/chat/route.ts`.
- `app/api/chat/route.ts` - chat widget handler. Calls the Anthropic API (`claude-opus-5`) with a system prompt built by `lib/cvContext.ts` from the CV data **and** `data/githubProjects.ts`. Requires `ANTHROPIC_API_KEY`; degrades to a "not configured" message without it rather than erroring. If you update `data/*.ts`, the chat's knowledge updates automatically - don't hardcode CV or repo facts a second time in the prompt.
- `private/` - the original CV/LinkedIn PDFs the site content was drafted from. This folder is gitignored because the source PDFs contain personal data (home address, date of birth). Do not move its contents into a tracked location, and do not commit personal data (address, DOB) anywhere in the tracked repo even if asked to "add more detail from the CV."

### Layout offset math (fragile - read before touching top spacing)

`TopNav` is a fixed `h-12` (48px) bar rendered on every page. Everything below it has to account for that, and the CV page stacks a _second_ bar on mobile:

- Every page's top-level content needs at least `pt-12` (or equivalent) to clear `TopNav`.
- `Sidebar`'s desktop `<aside>` starts at `top-12` (not `inset-y-0`), so it sits below `TopNav` instead of under it.
- `Sidebar`'s mobile top bar sits at `top-12` (below `TopNav`), and its dropdown at `top-[6.25rem]` (48px + the ~52px mobile bar height).
- `app/page.tsx`'s `<main>` uses `pt-32` on mobile (clears both stacked bars) and `md:pt-12` on desktop (clears just `TopNav`).
- `Hero`'s `min-h-[calc(100vh-6.25rem)]` (mobile) / `md:min-h-[calc(100vh-3rem)]` (desktop) mirror the same offsets so the hero still fills the remaining viewport height.

If you resize `TopNav` or `Sidebar`'s mobile bar, update all of the above together - they're derived from each other's heights, not from a shared constant.

## Conventions to follow

Full detail in `docs/CODING_STANDARDS.md`. Key points:

- Keep content in `data/`, not hardcoded in JSX.
- Use `"use client"` only where hooks/animation/events are needed; default to Server Components.
- Use the `@/` import alias.
- Use Tailwind utilities and the existing color tokens (`base`, `accent` in `tailwind.config.ts`); don't introduce a new design language or a second accent color.
- Use Framer Motion `whileInView` with `viewport={{ once: true }}` for section entrance animations.
- Run `npm run lint` and `npm run build` after non-trivial changes to catch type errors before reporting work as done.

## Testing changes

There is no test suite (a small marketing/portfolio site doesn't warrant one). To verify a change:

1. `npm run dev` and check the page in a browser at `http://localhost:3000`.
2. `npm run build` to confirm the production build and type-checking still pass.
3. For layout/animation changes, check both a desktop-width and mobile-width viewport, and check **both pages** (`/` and `/projects`) - the CV sidebar becomes a top bar with a hamburger menu below the `md` breakpoint (see `components/Sidebar.tsx`), and it stacks under the global `TopNav`.
4. After changing anything under `TopNav`, `Sidebar`, `PageTransition`, or `Hero`'s top offsets, re-read the "Layout offset math" note above - it's easy to fix one file and leave the others' hardcoded offsets stale.

## Things to avoid

- Don't add a CMS, database, or auth for what is a static personal page.
- Don't commit `.env.local`, the `private/` folder, or any personal data beyond what's already reflected in `data/*.ts`.
- Don't change the one-page/left-sidebar navigation structure of the CV page, or the two-page/top-nav structure of the site overall, without being asked - both are deliberate product requirements, not incidental choices.
