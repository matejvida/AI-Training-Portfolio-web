# Project context for AI assistants

This file orients AI coding assistants (Claude Code and similar tools) working in this repository. Read this before making changes.

## What this project is

A one-page personal portfolio site for Matej Vida (Technical Project Manager / Engineering Leader), built to be run locally or deployed as a static-friendly Next.js app. It is intentionally small and simple - resist the urge to add architecture it doesn't need.

## Stack

- Next.js 14 (App Router), TypeScript, React 18
- Tailwind CSS for styling
- Framer Motion for scroll/entry animations
- lucide-react for icons
- `@anthropic-ai/sdk`, used only by the chat widget's API route to call the Anthropic API
- No database, no auth; the Anthropic API is the one external service, and only the chat widget depends on it - the rest of the site works without it

## Where things live

- `data/*.ts` - **all page content**. If asked to update copy, dates, projects, skills, or contact info, edit here, not inside components.
- `components/sections/*.tsx` - one file per page section, each rendering an `id` matching `lib/sections.ts`.
- `components/Sidebar.tsx` - the left-hand nav; tracks the active section via `lib/useActiveSection.ts` (IntersectionObserver).
- `app/api/contact/route.ts` - contact form handler. Currently validates and logs only; see README "Wiring up the contact form" before assuming it sends real email.
- `components/ChatWidget.tsx` - the floating bottom-right chat button and panel. Client component; keeps its own message state and calls `app/api/chat/route.ts`.
- `app/api/chat/route.ts` - chat widget handler. Calls the Anthropic API (`claude-opus-5`) with a system prompt built by `lib/cvContext.ts` from the same `data/*.ts` files the page renders. Requires `ANTHROPIC_API_KEY`; degrades to a "not configured" message without it rather than erroring. If you update `data/*.ts`, the chat's knowledge updates automatically - don't hardcode CV facts a second time in the prompt.
- `private/` - the original CV/LinkedIn PDFs the site content was drafted from. This folder is gitignored because the source PDFs contain personal data (home address, date of birth). Do not move its contents into a tracked location, and do not commit personal data (address, DOB) anywhere in the tracked repo even if asked to "add more detail from the CV."

## Conventions to follow

Full detail in `docs/CODING_STANDARDS.md`. Key points:

- Keep content in `data/`, not hardcoded in JSX.
- Use `"use client"` only where hooks/animation/events are needed; default to Server Components.
- Use the `@/` import alias.
- Use Tailwind utilities and the existing color tokens (`base`, `accent`, `violet` in `tailwind.config.ts`); don't introduce a new design language.
- Use Framer Motion `whileInView` with `viewport={{ once: true }}` for section entrance animations.
- Run `npm run lint` and `npm run build` after non-trivial changes to catch type errors before reporting work as done.

## Testing changes

There is no test suite (a one-page marketing site doesn't warrant one). To verify a change:

1. `npm run dev` and check the page in a browser at `http://localhost:3000`.
2. `npm run build` to confirm the production build and type-checking still pass.
3. For layout/animation changes, check both a desktop-width and mobile-width viewport - the sidebar becomes a top bar with a hamburger menu below the `md` breakpoint (see `components/Sidebar.tsx`).

## Things to avoid

- Don't add a CMS, database, or auth for what is a static personal page.
- Don't commit `.env.local`, the `private/` folder, or any personal data beyond what's already reflected in `data/*.ts`.
- Don't change the one-page/left-sidebar navigation structure without being asked - it's a deliberate product requirement, not an incidental choice.
