# Project context for AI assistants

This file orients AI coding assistants (Claude Code and similar tools) working in this repository. Read this before making changes.

## What this project is

A personal portfolio site for Matej Vida (Technical Project Manager / Engineering Leader), built to be run locally or self-hosted. It has three pages - `/` (a one-page CV), `/projects` (GitHub repositories), and `/blog` - switched via a top nav with an animated transition. It is intentionally small and simple - resist the urge to add architecture it doesn't need.

## Stack

- Next.js 14 (App Router), TypeScript, React 18
- Tailwind CSS for styling
- Framer Motion for scroll/entry animations
- lucide-react for icons
- `@anthropic-ai/sdk`, used only by the chat widget's API route to call the Anthropic API
- `better-sqlite3` for the content database (blog posts + GitHub projects), accessed only through `lib/db.ts`
- No auth; the Anthropic API is the one external service, and only the chat widget depends on it - the rest of the site works without it

## Where things live

- `data/*.ts` - **all page content**. If asked to update copy, dates, projects, skills, or contact info, edit here, not inside components. Note the split described under "Content database" below: `githubProjects.ts` and `blogPosts.ts` are _seed_ data, not what the pages read at runtime.
- `app/page.tsx` - the CV page (`/`). Renders `Sidebar` + the CV section components.
- `app/projects/page.tsx` - the GitHub projects page (`/projects`). Reads from the database and renders `GithubRepoCard` per project.
- `app/blog/page.tsx` - the blog (`/blog`). Reads from the database and renders `BlogSidebar` + a `BlogPostCard` per post.
- `components/TopNav.tsx` - the site-wide top bar with the three page tabs (CV / GitHub / Blog). Lives in `app/layout.tsx`, so it renders on every page.
- `components/SectionSidebar.tsx` - **the shared in-page section nav**, used by both the CV page (via `Sidebar.tsx`) and the blog (via `BlogSidebar.tsx`). It owns the mobile bar, the dropdown, the desktop rail, and the active-section highlight. Change it here rather than duplicating the markup for a third caller.
- `components/PageTransition.tsx` - wraps `{children}` in `app/layout.tsx`; keys a Framer Motion `AnimatePresence` on `usePathname()` to crossfade between the three pages. This is _page_-level transition, distinct from the `whileInView` scroll animations used inside sections.
- `components/sections/*.tsx` - one file per CV section, each rendering an `id` matching `lib/sections.ts`.
- `components/Sidebar.tsx` / `components/BlogSidebar.tsx` - thin wrappers that feed items into `SectionSidebar`. Section ids come from `lib/sections.ts` for the CV and from post slugs for the blog.
- `lib/useActiveSection.ts` - the IntersectionObserver scroll-spy behind `SectionSidebar`. Generic over the id type; keyed on the joined ids so callers can pass a freshly-built array each render.
- `components/GithubRepoCard.tsx` - one repo card (title, description, why-built, tech tags, copyable clone command) on the GitHub projects page.
- `components/BlogPostCard.tsx` - one blog post (cover image via `next/image`, date, reading time, title, description, body, tags). Its `id` is the post slug, which is what `BlogSidebar` scrolls to.
- `app/api/contact/route.ts` - contact form handler. Currently validates and logs only; see README "Wiring up the contact form" before assuming it sends real email.
- `components/ChatWidget.tsx` - the floating bottom-right chat button and panel, rendered globally in `app/layout.tsx` (visible on every page). Client component; keeps its own message state and calls `app/api/chat/route.ts`.
- `app/api/chat/route.ts` - chat widget handler. Calls the Anthropic API (`claude-opus-5`) with a system prompt built by `lib/cvContext.ts` from the CV data in `data/*.ts` **and** the GitHub projects and blog posts read from the database. Requires `ANTHROPIC_API_KEY`; degrades to a "not configured" message without it rather than erroring. The chat's knowledge tracks the site content automatically - don't hardcode CV, repo, or post facts a second time in the prompt.
- `private/` - the original CV/LinkedIn PDFs the site content was drafted from. This folder is gitignored because the source PDFs contain personal data (home address, date of birth). Do not move its contents into a tracked location, and do not commit personal data (address, DOB) anywhere in the tracked repo even if asked to "add more detail from the CV."

### Content database

Blog posts and GitHub projects are **not** rendered straight from `data/*.ts` - they live in a SQLite database read per request:

- `lib/db.ts` is the only file that touches the database. It opens `db/portfolio.db`, runs `CREATE TABLE IF NOT EXISTS` migrations, and seeds from `data/blogPosts.ts` / `data/githubProjects.ts` **only when a table is empty**, so a restart never clobbers edited rows. It's marked `server-only`; never import it from a client component.
- Pages that read it (`app/blog/page.tsx`, `app/projects/page.tsx`) set `export const dynamic = "force-dynamic"`. Without that, Next.js would prerender them at build time and database edits would never appear. Keep it if you touch those files.
- `better-sqlite3` is native, so it's listed in `serverComponentsExternalPackages` in `next.config.mjs`. Removing that breaks the build.
- `db/` is gitignored. `npm run db:reset` deletes it so the next request re-seeds from `data/`.
- If asked to change blog/project _content_, edit the seed file **and** tell the user to run `npm run db:reset` - editing the file alone won't change what an existing database serves.

### Layout offset math (fragile - read before touching top spacing)

`TopNav` is a fixed `h-12` (48px) bar rendered on every page. Everything below it has to account for that, and the CV page stacks a _second_ bar on mobile:

- Every page's top-level content needs at least `pt-12` (or equivalent) to clear `TopNav`.
- `SectionSidebar`'s desktop `<aside>` starts at `top-12` (not `inset-y-0`), so it sits below `TopNav` instead of under it.
- `SectionSidebar`'s mobile bar sits at `top-12` (below `TopNav`), and its dropdown at `top-[6.25rem]` (48px + the ~52px mobile bar height). Both the CV and the blog inherit this, so fixing it once fixes both.
- `app/page.tsx` and `app/blog/page.tsx` use `pt-32` on mobile (clears both stacked bars) and `md:pt-12` on desktop (clears just `TopNav`). `app/projects/page.tsx` has no sidebar, so it only needs `pt-24`.
- `Hero`'s `min-h-[calc(100vh-6.25rem)]` (mobile) / `md:min-h-[calc(100vh-3rem)]` (desktop) mirror the same offsets so the hero still fills the remaining viewport height.
- `BlogPostCard` uses `scroll-mt-32 md:scroll-mt-20` so sidebar-triggered scrolling doesn't land posts underneath the fixed bars.

If you resize `TopNav` or `SectionSidebar`'s mobile bar, update all of the above together - they're derived from each other's heights, not from a shared constant.

### Other fixed-overlay gotcha

`ChatWidget`'s button is fixed in the bottom-right corner and floats over page content. The hero's availability badges carry a `pr-20 sm:pr-0` gutter specifically to stay out of that band on mobile - don't remove it without re-checking the overlap.

## Conventions to follow

Full detail in `docs/CODING_STANDARDS.md`. Key points:

- Keep content in `data/`, not hardcoded in JSX.
- Database access goes through `lib/db.ts` only - pages call `getBlogPosts()` / `getGithubProjects()` and stay unaware of the storage engine.
- Use `"use client"` only where hooks/animation/events are needed; default to Server Components. Pages that read the database must stay server components.
- Use the `@/` import alias.
- Use Tailwind utilities and the existing color tokens (`base`, `accent` in `tailwind.config.ts`); don't introduce a new design language or a second accent color.
- Use Framer Motion `whileInView` with `viewport={{ once: true }}` for section entrance animations.
- Run `npm run lint` and `npm run build` after non-trivial changes to catch type errors before reporting work as done.

## Testing changes

There is no test suite (a small marketing/portfolio site doesn't warrant one). To verify a change:

1. `npm run dev` and check the page in a browser at `http://localhost:3000`.
2. `npm run build` to confirm the production build and type-checking still pass.
3. For layout/animation changes, check both a desktop-width and mobile-width viewport, and check **all three pages** (`/`, `/projects`, `/blog`) - the section sidebars become a top bar with a hamburger menu below the `md` breakpoint, stacked under the global `TopNav`.
4. After changing anything under `TopNav`, `SectionSidebar`, `PageTransition`, or `Hero`'s top offsets, re-read the "Layout offset math" note above - it's easy to fix one file and leave the others' hardcoded offsets stale.
5. When verifying a visual fix, **measure it** (e.g. compare `getBoundingClientRect()` of the two elements) rather than eyeballing a screenshot - scaled-down screenshots have twice hidden real overlaps and twice suggested false ones in this repo.

## Things to avoid

- Don't add a CMS or auth. A database _is_ now in use (SQLite via `lib/db.ts`) for blog posts and GitHub projects - that was a deliberate request - but don't extend it to content that has no reason to be dynamic.
- Don't commit `.env.local`, the `db/` folder, the `private/` folder, or any personal data beyond what's already reflected in `data/*.ts`.
- Don't change the one-page/left-sidebar navigation structure of the CV page, or the three-page/top-nav structure of the site overall, without being asked - both are deliberate product requirements, not incidental choices.
- Don't narrow what the chat assistant knows about. Its context (`lib/cvContext.ts`) deliberately covers the CV, GitHub projects, and blog posts - all of the site's own content.
