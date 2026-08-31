# Project context for AI assistants

This file orients AI coding assistants (Claude Code and similar tools) working in this repository. Read this before making changes.

## What this project is

A personal portfolio site for Matej Vida (Technical Project Manager / Engineering Leader), built to be run locally or self-hosted. It has three public pages - `/` (a one-page CV), `/projects` (GitHub repositories), and `/blog` - switched via a top nav with an animated transition, plus an unlisted password-protected admin area at `/admin`. It is intentionally small and simple - resist the urge to add architecture it doesn't need.

## Stack

- Next.js 14 (App Router), TypeScript, React 18
- Tailwind CSS for styling
- Framer Motion for scroll/entry animations
- lucide-react for icons
- `@anthropic-ai/sdk`, used only by the chat widget's API route to call the Anthropic API
- `better-sqlite3` for the content database (blog posts + GitHub projects), accessed only through `lib/db.ts`. `PORTFOLIO_DB_PATH` overrides the file location; the test suite uses it for isolation.
- `@playwright/test` for the end-to-end suite in `tests/e2e` - the only tests in the repo
- Node's built-in `crypto` (scrypt) for the admin password and sessions - no auth library, no third-party identity provider
- External services are optional: the Anthropic API (chat widget only) and the GitHub API (the admin's repo import only). The public pages work without either.

## Where things live

- `data/*.ts` - **all page content**. If asked to update copy, dates, projects, skills, or contact info, edit here, not inside components. Note the split described under "Content database" below: `githubProjects.ts` and `blogPosts.ts` are _seed_ data, not what the pages read at runtime.
- `app/page.tsx` - the CV page (`/`). Renders `Sidebar` + the CV section components.
- `app/projects/page.tsx` - the GitHub projects page (`/projects`). Reads from the database and renders `ProjectsSidebar` + a `GithubRepoCard` per project.
- `app/blog/page.tsx` - the blog (`/blog`). Reads from the database and renders `BlogSidebar` + a `BlogPostCard` per post.
- `components/SiteFooter.tsx` - the fixed bottom bar (copyright / location). Rendered from `app/layout.tsx` and, like `TopNav`, **returns `null` on `/admin`**. Together the two form the fixed frame the content scrolls inside.
- `components/TopNav.tsx` - the top bar with the three public page tabs (CV / GitHub / Blog). Lives in `app/layout.tsx`, but **returns `null` on `/admin`** - the admin area is a private tool, not part of the public site's navigation, and has its own "back to the main page" links instead.
- `components/SectionSidebar.tsx` - **the shared in-page section nav**, used by all three public pages: the CV (`Sidebar.tsx`), GitHub projects (`ProjectsSidebar.tsx`), and the blog (`BlogSidebar.tsx`). It owns the mobile bar, the dropdown, the desktop rail, and the active-section highlight. Change it here rather than duplicating the markup for a fourth caller.
  - The desktop rail is `fixed`, so it never scrolls with the page. Only the item list scrolls, and only when it overflows: the header and footer are `shrink-0` and the `<nav>` is `min-h-0 flex-1 overflow-y-auto`. **`min-h-0` is load-bearing** - without it the flex child refuses to shrink and the rail grows past the viewport instead of scrolling.
  - **No ancestor of the rail may have a `transform`, `filter`, or `perspective`.** Any of those creates a containing block and silently turns `position: fixed` into `position: absolute` relative to that ancestor, so the rail scrolls away with the content. This has already broken once - see the note on `pageIn` in `tailwind.config.ts`.
- `components/PageTransition.tsx` - wraps `{children}` in `app/layout.tsx`; keys a **CSS** enter animation on `usePathname()`. Deliberately CSS-only, enter-only, and **opacity-only** - Framer Motion `AnimatePresence` exit animations leave App Router pages stuck at `opacity: 0`, and animating `transform` here breaks `position: fixed` for every sidebar underneath it. Read the comments in that file and on `pageIn` in `tailwind.config.ts` before changing either.
- `components/sections/*.tsx` - one file per CV section, each rendering an `id` matching `lib/sections.ts`.
- `components/Sidebar.tsx` / `components/ProjectsSidebar.tsx` / `components/BlogSidebar.tsx` - thin wrappers that feed items into `SectionSidebar`. Section ids come from `lib/sections.ts` for the CV, and from slugs for projects and posts. All three pass the same `components/SidebarFooter.tsx`, so the email / LinkedIn / admin links sit at the bottom of the rail on every public page.
- `lib/useActiveSection.ts` - the IntersectionObserver scroll-spy behind `SectionSidebar`. Generic over the id type; keyed on the joined ids so callers can pass a freshly-built array each render.
- `components/GithubRepoCard.tsx` - one repo card (title, description, why-built, tech tags, copyable clone command). Its `id` is the project slug, which is what `ProjectsSidebar` scrolls to.
- `components/BlogPostCard.tsx` - one blog post (cover image via `next/image`, date, reading time, title, description, body, tags). Its `id` is the post slug, which is what `BlogSidebar` scrolls to.
- `app/api/contact/route.ts` - contact form handler. Currently validates and logs only; see README "Wiring up the contact form" before assuming it sends real email.
- `components/ChatWidget.tsx` - the floating bottom-right chat button and panel, rendered globally in `app/layout.tsx` (visible on every page). Client component; keeps its own message state and calls `app/api/chat/route.ts`.
- `app/api/chat/route.ts` - chat widget handler. Calls the Anthropic API (`claude-opus-5`) with a system prompt built by `lib/cvContext.ts` from the CV data in `data/*.ts` **and** the GitHub projects and blog posts read from the database. Requires `ANTHROPIC_API_KEY`; degrades to a "not configured" message without it rather than erroring. The chat's knowledge tracks the site content automatically - don't hardcode CV, repo, or post facts a second time in the prompt.
- `private/` - the original CV/LinkedIn PDFs the site content was drafted from. This folder is gitignored because the source PDFs contain personal data (home address, date of birth). Do not move its contents into a tracked location, and do not commit personal data (address, DOB) anywhere in the tracked repo even if asked to "add more detail from the CV."

### Content database

Blog posts and GitHub projects are **not** rendered straight from `data/*.ts` - they live in a SQLite database read per request:

- `lib/db.ts` is the only file that touches the database. It opens `db/portfolio.db`, runs `CREATE TABLE IF NOT EXISTS` migrations, and seeds from `data/blogPosts.ts` / `data/githubProjects.ts` **only when a table is empty**, so a restart never clobbers rows edited through `/admin`. It's marked `server-only`; never import it from a client component.
- The write functions in `lib/db.ts` (`upsert*`, `delete*`, and the `admin_*` helpers) do **not** check authorization - that check belongs at the server-action boundary. Don't call them from anywhere that hasn't verified the session.
- `npm run db:reset` also wipes the admin password hash and all sessions, not just content.
- Pages that read it (`app/blog/page.tsx`, `app/projects/page.tsx`) set `export const dynamic = "force-dynamic"`. Without that, Next.js would prerender them at build time and database edits would never appear. Keep it if you touch those files.
- `better-sqlite3` is native, so it's listed in `serverComponentsExternalPackages` in `next.config.mjs`. Removing that breaks the build.
- `db/` is gitignored. `npm run db:reset` deletes it so the next request re-seeds from `data/`.
- If asked to change blog/project _content_, edit the seed file **and** tell the user to run `npm run db:reset` - editing the file alone won't change what an existing database serves.

### Admin area and its security invariants

`/admin` manages blog posts and GitHub projects. It is unlisted (no nav link, `robots: noindex`) but that is obscurity, not security - the real protection is below. **Do not weaken any of these:**

- `lib/auth.ts` owns passwords and sessions. Passwords are stored as **scrypt hashes** with a random salt and compared with `timingSafeEqual`. Never store, log, or return a plaintext password, and never swap the KDF for a plain hash like SHA-256.
- The session cookie holds a random token; the database stores only its SHA-256 (`admin_sessions.token_hash`). Keep it that way - storing raw tokens would let a database leak forge sessions. The cookie must stay `httpOnly`, `sameSite: "lax"`, and `secure` in production.
- **Every server action in `app/admin/actions.ts` calls `requireAdmin()` first.** Server actions are network endpoints; a hidden button is not access control. If you add an action, add the check - and put it before anything reads or writes data.
- `app/admin/page.tsx` checks `isAuthenticated()` _before_ loading any content, so an unauthenticated request never receives post or project data in the payload. **There is no route that reveals the admin interface without a session** - a direct URL, a `<Link>` prefetch's RSC payload, a fabricated cookie, and a replayed post-logout cookie all render the login form and nothing else. `tests/e2e/security.spec.ts` covers each of those; keep it that way if you touch the gate.
- Signing out deletes the session row, not just the cookie, so a copied token stops working immediately.
- The password is seeded from `ADMIN_PASSWORD` only when no hash exists yet; after that the database wins, so a stale env var can't silently revert a changed password. If the env var is unset and no hash exists, the page stays **locked** - never make an unauthenticated "set initial password" screen, which would let the first visitor claim the admin account.
- Login failures are throttled in-process (`lib/auth.ts`). It resets on restart and is per-process by design; move it to the database before running multiple instances.
- Keep the `noindex` on the admin page.
- **Currently the CV sidebar footer links to `/admin`** (a shield icon next to LinkedIn), added deliberately so the site can be demoed. That makes the admin area publicly discoverable, so the password is the only thing protecting it - all the more reason not to weaken any of the above. If the site goes live for real, removing that link in `components/Sidebar.tsx` is a reasonable hardening step, but don't remove it unprompted.

`lib/github.ts` fetches public repo metadata for the admin's "Fetch" button. It refuses non-public repos, times out after 10s, and maps GitHub errors (404 / rate limit) to readable messages. It is only ever called from an authenticated action.

### Layout offset math (fragile - read before touching top or bottom spacing)

The public pages sit inside a **fixed frame**: `TopNav` is an `h-12` (48px) bar pinned to the top, `SiteFooter` an `h-12` bar pinned to the bottom, and page content scrolls in the band between them. On mobile a _second_ bar - the sidebar's collapsed bar - stacks under `TopNav`. Neither bar renders on `/admin`.

Everything below is derived from those two heights, not from a shared constant, so they have to be changed together:

- `SectionSidebar`'s desktop `<aside>` spans `top-12` to `bottom-12`, i.e. exactly the band between the two bars.
- `SectionSidebar`'s mobile bar sits at `top-12` (below `TopNav`), and its dropdown at `top-[6.25rem]` (48px + the ~52px mobile bar height). All three public pages inherit this.
- All three public pages use `pt-32 md:pt-12` (clearing the stacked bars on mobile, just `TopNav` on desktop), `pb-24` (clearing `SiteFooter`), and `md:pl-64` (clearing the rail). `app/admin/page.tsx` has no bars at all, so it just uses `pt-16 pb-24`.
- `Hero`'s `min-h-[calc(100vh-9.25rem)]` (mobile: 48px nav + 52px section bar + 48px footer) and `md:min-h-[calc(100vh-6rem)]` (desktop: 48px nav + 48px footer) mirror the same offsets so the hero fills exactly the visible band.
- `BlogPostCard` and `GithubRepoCard` use `scroll-mt-32 md:scroll-mt-20` so sidebar-triggered scrolling doesn't land them underneath the fixed bars.
- `ChatWidget`'s button sits at `bottom-16` and its panel at `bottom-36`, both above `SiteFooter`. If the footer's height changes, these move with it.

`tests/e2e/footer.spec.ts` asserts the frame stays pinned, the rail spans exactly the band between the bars, and no content is left trapped behind the footer at the bottom of a page. Run it after touching any of the above.

### Other fixed-overlay gotcha

`ChatWidget`'s button is fixed in the bottom-right corner and floats over page content. The hero's availability badges carry a `pr-20 sm:pr-0` gutter specifically to stay out of that band on mobile - don't remove it without re-checking the overlap. The button also has to clear `SiteFooter`; `tests/e2e/footer.spec.ts` checks that on desktop and mobile.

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

There is an end-to-end Playwright suite in `tests/e2e` (88 tests, ~2 minutes). **Run `npm test` after any non-trivial change** - it is the fastest way to know you haven't broken a page, and it has already caught real regressions.

1. `npm test` (add `npm run test:offline` if you have no network - four tests call the real GitHub API).
2. `npm run lint` and `npm run build` for type errors and lint.
3. `npm run dev` and look at the page for anything visual the suite can't judge (taste, spacing, colour).
4. After changing anything under `TopNav`, `SectionSidebar`, `PageTransition`, or `Hero`'s top offsets, re-read the "Layout offset math" note above - it's easy to fix one file and leave the others' hardcoded offsets stale.

### Writing tests

- **`toBeVisible()` is not enough.** It passes on an element at `opacity: 0`, and this site animates opacity everywhere - a shipped bug once left every page permanently transparent while every `toBeVisible()` would have passed. Use `expectFullyVisible()` from `tests/e2e/helpers/visibility.ts`, which also checks effective opacity through ancestors. Use `expectVisibleAfterScroll()` for anything animated in with `whileInView`, which only fires once the element enters the viewport.
- **Assert against `data/*.ts`**, not hardcoded strings, so adding content extends the coverage instead of leaving it stale.
- **Prefer roles and `aria-current` over CSS classes.** Active nav state is exposed via `aria-current` specifically so tests don't depend on Tailwind class names.
- **The suite shares one database and one server process.** Config `projects` enforce three ordered stages - read-only `pages`, then `admin` (writes), then `security` (its rate-limit test locks the login for the rest of the run). Keep `testMatch` patterns anchored (`/[\\/]name\.spec\.ts$/`): an unanchored `projects.spec.ts` also matches `admin-projects.spec.ts`.
- **Admin specs must clean up after themselves** - delete what they create and restore what they edit - so the counts other tests assert stay correct.
- When verifying a visual fix by hand, **measure it** (compare `getBoundingClientRect()`) rather than eyeballing a screenshot - scaled-down screenshots have twice hidden real overlaps and twice suggested false ones in this repo.

## Things to avoid

- A database and a single-password admin login _are_ now in use (both deliberate requests). Don't extend the database to content that has no reason to be dynamic, and don't grow the auth into multi-user accounts or roles without being asked.
- Don't commit `.env.local`, the `db/` folder, the `private/` folder, or any personal data beyond what's already reflected in `data/*.ts`. The database holds the admin password hash - never commit it or paste its contents anywhere.
- Never hardcode a password, token, or session value into the repo - tests and fixtures included. If you set one up while testing, delete the `db/` folder and `.env.local` afterwards so a known credential doesn't survive.
- Don't change the one-page/left-sidebar navigation structure of the CV page, or the three-page/top-nav structure of the site overall, without being asked - both are deliberate product requirements, not incidental choices.
- Don't narrow what the chat assistant knows about. Its context (`lib/cvContext.ts`) deliberately covers the CV, GitHub projects, and blog posts - all of the site's own content.
