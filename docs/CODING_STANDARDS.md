# Coding Standards

Conventions for this repository. Keep changes consistent with these rules so the codebase stays simple and predictable.

## General

- Keep it simple: this is a small portfolio site (three public pages plus an admin area), not an application. Avoid adding state management libraries, extra routes, or backend services unless a section genuinely needs one.
- Prefer editing an existing file over creating a new one. Only split a component out when it is reused or a single file grows unwieldy (roughly 150+ lines).
- No dead code, no commented-out blocks, no TODOs left in committed code - open an issue or just do it.

## TypeScript

- `strict` mode is on (see `tsconfig.json`) - do not disable it or use `any` to work around a type error. Fix the type instead.
- Export explicit types for shared data shapes (see `data/*.ts` for the pattern: a typed array plus an exported `type`).
- Use the `@/` path alias (configured in `tsconfig.json`) for imports from the project root instead of relative `../../..` paths.

## React / Next.js

- This project uses the **App Router** (`app/`). Server Components are the default; add `"use client"` only when a component needs hooks, browser APIs, or event handlers (see `components/Sidebar.tsx` or any section with animation for examples).
- Page content (copy, links, dates) belongs in `data/*.ts`, not hardcoded inside components. Components should read from `data/` (or from `lib/db.ts`) and render it.
- One section of the CV page = one component under `components/sections/`. Each section owns its `id` (used for anchor navigation) matching the ids declared in `lib/sections.ts`.
- The site has exactly three public routes (`app/page.tsx`, `app/projects/page.tsx`, `app/blog/page.tsx`), switched via `components/TopNav.tsx`, plus the unlisted `app/admin`. Don't add a fourth public page or an alternate way to navigate between them without being asked.
- The public pages sit in a fixed frame: `TopNav` at the top, `SiteFooter` at the bottom, content scrolling between. Both are `h-12`, and several offsets are derived from that - read "Layout offset math" in `CLAUDE.md` before changing either height.
- `TopNav` and `SiteFooter` are both hidden on `/admin` on purpose - the admin area is a private tool, and carries its own "back to the main page" links instead. If you add another admin screen, give it one too.
- In-page section navigation is `components/SectionSidebar.tsx`, used by all three public pages. A new page that needs a section rail should wrap that component (like `Sidebar.tsx`, `ProjectsSidebar.tsx`, and `BlogSidebar.tsx` do), not reimplement the bar/dropdown/rail markup. The rail is `fixed` and scrolls its item list internally - keep the `min-h-0` on the `<nav>` if you touch it, or the rail will grow past the viewport instead of scrolling. Never put a `transform`, `filter`, or `perspective` on one of its ancestors: that creates a containing block and turns `fixed` into `absolute`, so the rail scrolls away with the page.

## Data access

- All database reads go through `lib/db.ts`. Pages call the exported query functions; nothing else opens a connection or writes SQL.
- `lib/db.ts` is `server-only`. Never import it - directly or transitively - from a `"use client"` component. Pass the loaded data down as props instead (see `app/blog/page.tsx` handing posts to `BlogSidebar`).
- Any page that reads the database must set `export const dynamic = "force-dynamic"`, otherwise Next.js prerenders it at build time and later database edits never appear.
- Row shapes are `snake_case` in SQL and mapped to `camelCase` domain types inside `lib/db.ts`. Keep that mapping in the query functions so the rest of the app only sees the domain types.
- Write functions in `lib/db.ts` assume the caller has already authorized the request. Authorization belongs at the server-action boundary, not in the data layer.

## Admin and authentication

- Mutations from the admin UI are **server actions** in `app/admin/actions.ts`, not API routes. (The two API routes that remain, `/api/chat` and `/api/contact`, are called from client components and predate this.)
- Every action starts with `requireAdmin()`. Server actions are reachable endpoints - a hidden or disabled button proves nothing about who is calling.
- Validate and normalize input inside the action (slugs, dates, numeric ranges, list fields), and return a readable `{ ok, error }` rather than throwing raw errors at the user.
- Passwords: scrypt with a random salt, compared using `timingSafeEqual`. Session tokens: random bytes in the cookie, only the SHA-256 in the database. Don't introduce a weaker scheme.
- Never log or return secrets - passwords, session tokens, or API keys - even in error paths.

## Styling

- Tailwind CSS utility classes only - no CSS modules or styled-components. Shared, non-trivial styles (e.g. the glass-card effect) go in `app/globals.css` as a small utility class.
- Follow the existing color tokens defined in `tailwind.config.ts` (`base`, `accent`) rather than introducing new arbitrary colors.
- Keep the design consistent: dark background, a single cyan/teal accent, monospace for labels/eyebrows, sans-serif for body copy. The palette was deliberately narrowed to one accent hue for a more professional look - don't reintroduce a second accent color without being asked.

## Animation

- Use [Framer Motion](https://www.framer.com/motion/) for animation, already a dependency.
- Use `whileInView` (not `animate`) for content further down the page so it animates in as the user scrolls, and set `viewport={{ once: true }}` so it doesn't replay on every scroll up/down.
- The transition between pages is handled once, in `components/PageTransition.tsx` (keyed on `usePathname()`), and is **CSS-driven, enter-only, and opacity-only on purpose** - Framer Motion `AnimatePresence` exit animations leave App Router pages stuck at `opacity: 0`. Read the comment in that file before changing it, and don't add a second, competing page-transition mechanism.
- Keep animations subtle (short durations, small offsets) - this is a professional portfolio, not a motion showcase.

## Comments

- Write comments only to explain _why_, not _what_. Well-named variables and functions should make the "what" obvious.
- A short file-level comment explaining the purpose of a `data/*.ts` file or a non-obvious API route is welcome; narrating component JSX line by line is not.

## Tests

- End-to-end tests live in `tests/e2e` and run with `npm test`. Run them after any non-trivial change.
- Assert visibility with `expectFullyVisible()` / `expectVisibleAfterScroll()` from `tests/e2e/helpers/visibility.ts`, not `toBeVisible()` - the latter passes on an element at `opacity: 0`, which this site's animations make a real failure mode.
- Select by role, label, or `aria-current`. Don't assert on Tailwind class names; if a piece of state isn't reachable semantically, add the ARIA attribute to the component (that is why the nav has `aria-current`) rather than reaching into `className`.
- Drive assertions from `data/*.ts` so new content is covered automatically.
- Tests share one database: anything that writes must clean up after itself, and new spec files must be added to the right `projects` stage in `playwright.config.ts`.

## Formatting and linting

Before committing, run:

```bash
npm run lint
npm run format
npm test
```

All three should pass with no errors.
