# Tutorial: how this site is built

## Who this is for

You. Specifically: someone who has written production code before — Java, Android, PHP — but hasn't worked in this particular stack. So this tutorial does **not** explain what a variable or a function is. It explains what React, Next.js, TypeScript, and Tailwind actually _are_, why each one is here, and how they fit together, using comparisons to things you already know where they help.

Read it in order the first time. Parts 1 and 2 are background and shape; Part 3 is the actual code; Part 4 is an honest list of what I'd fix.

---

# Part 1 — The technology

## The one idea that explains most of it

A website is two programs talking to each other:

1. A **server** program that receives an HTTP request and returns HTML.
2. A **browser** program that receives that HTML, draws it, and then runs JavaScript to make it interactive.

Everything below is either "helps write the server half", "helps write the browser half", or "helps write both from one codebase". That last category is what a **framework** like Next.js is for.

If you've built an Android app: the browser is roughly the device (draws UI, handles taps), and the server is roughly your backend. The unusual part of the web is that the _same language_ (JavaScript) runs on both sides, and modern frameworks let you write both halves in one project — which is convenient and also the source of most of the confusion.

## Node.js and npm

**Node.js** is JavaScript running outside a browser. Historically JavaScript only ran in browsers; Node took the browser's JS engine and let it run on a server, reading files and listening on ports. That's what makes "same language on both sides" possible. Our server half runs on Node.

**npm** is the package manager — Node's equivalent of Gradle/Maven. Two files matter:

- `package.json` — what the project is, what it depends on, and named commands (`scripts`).
- `package-lock.json` — the exact resolved version of every dependency and sub-dependency, so the build is reproducible. Committed on purpose; never hand-edit.

`node_modules/` is where the downloaded dependencies live. It is enormous and never committed — `npm install` recreates it from the lockfile.

From `package.json`:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "test": "playwright test",
  "db:reset": "node -e \"require('node:fs').rmSync('db',{recursive:true,force:true}); ...\""
}
```

`npm run dev` runs the first one. (`npm test` is special-cased and doesn't need `run`.)

## TypeScript

JavaScript has no static types. **TypeScript** adds them, then compiles down to plain JavaScript. It is to JavaScript roughly what Kotlin's null-safety is to Java: the same runtime, with a compiler that refuses to let a category of bugs through.

```ts
export type BlogPost = {
  slug: string;
  title: string;
  tags: string[];
  readingMinutes: number;
};
```

Now anything handling a `BlogPost` gets autocomplete, and misspelling `post.titel` fails the build instead of rendering `undefined`.

The project runs TypeScript in **strict** mode, which includes `noUncheckedIndexedAccess`. That's why you'll see `!` in places like `blogPostSeed[0]!` — indexing an array gives you `BlogPost | undefined`, because index 0 might not exist, and `!` is you telling the compiler "I know it does". It's an escape hatch, used sparingly.

## React

**React** is a library for building UI out of composable functions.

The core idea: a component is a function that takes data (`props`) and returns a description of UI. You never write "find this element and change its text". You change the data and re-return the description; React works out the minimal DOM changes. If you've used Jetpack Compose, this is the same mental model — Compose was directly influenced by React.

```tsx
function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border px-3 py-1 text-xs">{children}</span>;
}
```

That `<span ...>` inside JavaScript is **JSX** — HTML-like syntax that compiles to function calls. `className` instead of `class` because `class` is a reserved word in JavaScript.

**State** is data that changes over time and should cause a re-render:

```tsx
const [open, setOpen] = useState(false);
```

`open` is the current value; `setOpen` changes it and triggers a re-render. Functions starting with `use` are **hooks**, and they only work inside components.

## Next.js

React alone only handles the browser half. **Next.js** is the framework around it: routing, server rendering, bundling, an API layer.

Three things to understand:

**1. Routing is the folder structure.** No route table. A folder under `app/` with a `page.tsx` in it becomes a URL:

```
app/page.tsx           →  /
app/projects/page.tsx  →  /projects
app/blog/page.tsx      →  /blog
app/admin/page.tsx     →  /admin
```

`app/layout.tsx` wraps every page — it's where the shared shell lives.

**2. Server Components vs Client Components.** This is the concept that trips everyone up, and it's central to this codebase.

By default in Next's App Router, a component runs **on the server only**. It renders to HTML, and its code is never sent to the browser. It can read files, query a database, use secrets — because the user never receives it.

Adding `"use client"` at the top of a file opts it into the browser: its code gets bundled and shipped, it hydrates, and it can use state, effects, and event handlers.

|                                | Server Component (default) | Client Component (`"use client"`)         |
| ------------------------------ | -------------------------- | ----------------------------------------- |
| Where it runs                  | Server only                | Server (for initial HTML) **and** browser |
| Can query the database         | Yes                        | No                                        |
| Can use `useState` / `onClick` | No                         | Yes                                       |
| Code shipped to the browser    | No                         | Yes                                       |

The rule of thumb the project follows: **server by default, client only where you need interactivity.** That's why `app/blog/page.tsx` (queries SQLite) is a server component, but `components/BlogSidebar.tsx` (tracks scroll position, handles clicks) is a client one. The server component loads the data and passes it down as props.

**3. Rendering can be static or dynamic.** By default Next tries to render pages once at build time and serve the same HTML to everyone — fast, but wrong for us: our content comes from a database that changes. Hence, in `app/blog/page.tsx`:

```ts
export const dynamic = "force-dynamic";
```

"Render this on every request." Without it, blog edits would never appear.

## Tailwind CSS

CSS styles pages. Traditionally you write CSS in separate files and reference class names you invented. **Tailwind** inverts that: it gives you thousands of tiny single-purpose classes and you compose them in the markup.

```tsx
<div className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm">
```

That's `display:flex; align-items:center; gap:0.75rem; border-radius:0.375rem; padding:0.625rem 0.75rem; font-size:0.875rem`.

It looks noisy and the objection is fair. What you get: no naming things, no dead CSS, no "will editing this class break another page", and the styles sit next to the markup they affect. Prefixes like `md:` apply only above a breakpoint — `md:pl-64` means "left padding of 16rem on medium screens and up", which is how the layout makes room for the sidebar on desktop but not mobile.

`tailwind.config.ts` defines the project's design tokens — the `base` and `accent` colors, the fonts, the keyframes.

## Framer Motion

An animation library for React. You use `motion.div` instead of `div` and describe states:

```tsx
<motion.article
  initial={{ opacity: 0, y: 20 }}      // before
  whileInView={{ opacity: 1, y: 0 }}   // once scrolled into view
  viewport={{ once: true }}            // don't replay on scroll back
>
```

Convenient, and — as Part 3 explains — the source of the nastiest bug in this project.

## SQLite and better-sqlite3

**SQLite** is a complete SQL database that lives in a single file, with no server process. For a personal site this is close to ideal: no Docker, no connection strings, `npm run dev` just works.

**better-sqlite3** is the Node driver. It's _synchronous_ — `db.prepare(...).get()` returns rows directly rather than a Promise. That's unusual in Node and deliberate: SQLite reads are a local file read, measured in microseconds, and synchronous code is far simpler to reason about.

It's a **native module** (compiled C, not JavaScript), which is why `next.config.mjs` has:

```js
experimental: {
  serverComponentsExternalPackages: ["better-sqlite3"];
}
```

The bundler can't bundle compiled binaries, so this tells Next to leave it alone and `require()` it at runtime.

## Playwright

A **browser automation and testing** framework. It launches a real Chromium, clicks real buttons, and asserts on what a real user would see. These are **end-to-end tests**: they exercise the whole stack — browser, server, database — rather than individual functions.

## The Anthropic API

The chat widget sends questions to Claude and renders the answers. `@anthropic-ai/sdk` is the client library. The key detail: it is called **only from the server** (`app/api/chat/route.ts`), never from the browser — otherwise the API key would be in the page source for anyone to steal.

## Git

Version control. Every change here is a commit with a message explaining _why_. `.gitignore` lists what must never be committed: `node_modules/`, build output, `.env.local` (secrets), `db/` (generated), and `private/` (your CV PDFs, which contain your home address and date of birth).

---

# Part 2 — High-level walkthrough

## What was built

A portfolio site with three public pages and a private admin area:

| Route       | What it is                                                                   |
| ----------- | ---------------------------------------------------------------------------- |
| `/`         | One-page CV: hero, career timeline, projects, skills, "why me", contact form |
| `/projects` | GitHub repositories with descriptions and clone commands                     |
| `/blog`     | Blog posts with cover images                                                 |
| `/admin`    | Password-protected editor for posts and repos (unlisted)                     |

Plus a floating AI chat widget on every public page, and 108 automated tests.

## The shape of it

```
┌──────────────────────────────────────────────┐
│ TopNav            (fixed, h-12)              │  ← never scrolls
├──────────────────────────────────────────────┤
│ ┌──────────┐ ┌─────────────────────────────┐ │
│ │ Section  │ │ <main>                      │ │
│ │ Sidebar  │ │   page content scrolls here │ │  ← the scrolling band
│ │ (fixed)  │ │                             │ │
│ └──────────┘ └─────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ SiteFooter        (fixed, h-12)              │  ← never scrolls
└──────────────────────────────────────────────┘
```

`app/layout.tsx` renders the frame — `BackgroundBlobs`, `TopNav`, `SiteFooter`, `ChatWidget` — and wraps the page in `PageTransition`:

```
layout
 ├── BackgroundBlobs      (fixed, decorative)
 ├── TopNav               (fixed top)
 ├── PageTransition
 │    └── the current page  →  SectionSidebar (fixed) + <main> (scrolls)
 ├── SiteFooter           (fixed bottom)
 └── ChatWidget           (fixed, floating)
```

The layout renders once and stays; only the innermost part swaps when you navigate — which is exactly what caused _both_ transition bugs in Part 3. The two `h-12` bars are the reference for a set of hand-derived offsets (page padding, the sidebar's `top-12 bottom-12`, the hero's `min-height`, where the chat button sits). They aren't computed from a shared constant, so changing one bar's height means changing all of them — which is why `CLAUDE.md` has a section devoted to it.

## What happens when someone loads `/blog`

1. Browser sends `GET /blog`.
2. Next matches `app/blog/page.tsx`. It's `force-dynamic`, so it runs now, not from a cache.
3. The page (a **server** component) calls `getBlogPosts()`, which opens SQLite and reads rows.
4. React renders the page to HTML **on the server** and streams it back. The user sees content immediately, without waiting for JavaScript.
5. In the browser, the client components (`BlogSidebar`, `BlogPostCard`) **hydrate** — their JavaScript attaches to the existing HTML and they become interactive.
6. Scrolling now triggers the entrance animations and the sidebar's scroll-spy.

Step 4 is why this isn't a single-page app: the first paint is real HTML from the server.

## Where things live

```
app/          Routes. One folder per URL, plus layout.tsx and the API routes.
components/   Reusable UI. sections/ holds one file per CV section.
data/         All the content, as typed TypeScript.
lib/          Non-UI logic: database, auth, GitHub client, hooks.
tests/e2e/    Playwright tests.
public/       Static files served as-is (the blog cover images).
docs/         Coding standards.
db/           The generated SQLite file. Gitignored.
private/      Your source CV PDFs. Gitignored.
```

Two conventions worth internalising:

- **Content lives in `data/`, never hardcoded in components.** To change a job title you edit `data/experience.ts`, not JSX.
- **Database access lives in `lib/db.ts`, nowhere else.** Pages call `getBlogPosts()` and have no idea SQLite exists. Swapping to Postgres means rewriting one file.

---

# Part 3 — Detailed code review

## 3.1 Content as typed data

Every piece of copy is data with a type attached:

```ts
// data/experience.ts
export type ExperienceEntry = {
  period: string;
  role: string;
  company: string;
  location: string;
  description: string[];
};

export const experience: ExperienceEntry[] = [
  {
    period: "Aug 2023 - Present",
    role: "Technical Project Manager",
    company: "GlobalLogic d.o.o.",
    location: "Zagreb, Croatia",
    description: ["Lead delivery for enterprise clients - NBCUniversal, Vizio, WPP - ..."],
  },
  // ...
];
```

The component just maps over it:

```tsx
{
  experience.map((entry) => (
    <div key={entry.company + entry.period}>
      <p>{entry.period}</p>
      <h3>{entry.role}</h3>
      {/* ... */}
    </div>
  ));
}
```

`key` is React's identity hint for list items — it uses it to tell which item is which between renders. It must be unique and stable.

**Why this matters beyond tidiness:** the tests import the same data and assert against it. Add a job to `data/experience.ts` and the test that checks every job appears on the page automatically covers it. Content and its test can't drift apart, because there's one source.

## 3.2 The database layer

`lib/db.ts` is the only file that touches SQLite. It opens the file lazily, creates tables if missing, and seeds from `data/*.ts` only when a table is empty:

```ts
function getDb(): Database.Database {
  if (db) return db; // reuse the connection

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");

  migrate(db); // CREATE TABLE IF NOT EXISTS ...
  seedIfEmpty(db); // insert data/*.ts rows only into empty tables
  return db;
}
```

Three deliberate choices:

- **Seed only when empty**, so restarting never overwrites something you edited in `/admin`.
- **WAL mode** (write-ahead logging) lets reads continue during a write.
- **Configurable path**, which is what lets the tests run against a throwaway database:

```ts
const DB_PATH = process.env.PORTFOLIO_DB_PATH
  ? path.resolve(process.env.PORTFOLIO_DB_PATH)
  : path.join(process.cwd(), "db", "portfolio.db");
```

Queries use **parameter binding**, never string concatenation:

```ts
export function deleteBlogPost(slug: string): void {
  getDb().prepare("DELETE FROM blog_posts WHERE slug = ?").run(slug);
}
```

The `?` is a placeholder the driver fills in safely. Concatenating (`"... WHERE slug = '" + slug + "'"`) is how SQL injection happens — a slug of `x'; DROP TABLE blog_posts; --` would execute. There is no such concatenation anywhere in this file.

The file starts with `import "server-only"`, a marker package that makes the **build fail** if a client component ever imports it. That's a guardrail, not a convention — it can't be forgotten.

Columns are `snake_case` in SQL and mapped to `camelCase` in the returned object, so the rest of the app only ever sees the domain type:

```ts
return rows.map((row) => ({
  slug: row.slug,
  coverImage: row.cover_image, // snake → camel
  tags: JSON.parse(row.tags) as string[], // SQLite has no array type
  readingMinutes: row.reading_minutes,
}));
```

## 3.3 The shared sidebar and the scroll-spy

All three public pages have the same left rail — and the same footer of contact/admin icons pinned to its bottom. Rather than three copies, there's one `SectionSidebar`, one `SidebarFooter`, and three thin wrappers:

```tsx
// components/ProjectsSidebar.tsx — the entire component
export function ProjectsSidebar({ projects }: { projects: { slug: string; title: string }[] }) {
  const items: SidebarItem[] = projects.map((project) => ({
    id: project.slug,
    label: project.title,
    icon: Github,
  }));

  return (
    <SectionSidebar
      title="Projects"
      subtitle={`${projects.length} repositories`}
      items={items}
      footer={<SidebarFooter />}
    />
  );
}
```

Highlighting whichever section is on screen uses `IntersectionObserver` — a browser API that tells you when an element enters or leaves a region, without you polling scroll position:

```ts
// lib/useActiveSection.ts (trimmed)
const observer = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

    const id = visible[0]?.target.id as T | undefined;
    if (id) setActiveId(id);
  },
  { rootMargin: "-20% 0px -60% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
);
```

`rootMargin: "-20% 0px -60% 0px"` shrinks the detection region to a horizontal band between 20% and 40% down the viewport. Without it, several sections are "visible" at once and the highlight flickers. The band means "whatever is in the upper-middle of the screen is what you're reading".

One subtle bug that was designed out:

```ts
const idsKey = sectionIds.join("|");
useEffect(() => {
  /* ... */
}, [idsKey]);
```

Callers pass a freshly-built array each render (`posts.map(p => p.slug)`). A `useEffect` compares dependencies by identity, and a new array is never identical to the previous one — so depending on the array directly would tear down and rebuild the observer on **every render**. Depending on the joined string compares by value instead.

### The sidebar's own scroll

The rail is `fixed`, so it doesn't move with the page. When it has more entries than fit, only the item list scrolls — the header and footer stay put:

```tsx
<aside className="fixed bottom-0 left-0 top-12 ... flex-col">
  <div className="shrink-0">{/* title */}</div>
  <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">{/* items */}</nav>
  {footer && <div className="mt-8 shrink-0">{footer}</div>}
</aside>
```

`min-h-0` is load-bearing and counter-intuitive. A flex item's default `min-height` is `auto`, meaning "never shrink below your content". Without `min-h-0` the nav refuses to shrink, so `overflow-y-auto` never activates and the rail grows past the bottom of the screen instead of scrolling. This same rule — flex/grid items default to `min-*: auto` — caused a separate bug in Part 3.7.

## 3.4 The page transition, and the bug worth studying

This is the most instructive part of the codebase.

The original implementation used Framer Motion's `AnimatePresence`, which animates elements as they leave:

```tsx
// The broken version
<AnimatePresence mode="wait">
  <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -12 }}>
    {children}
  </motion.div>
</AnimatePresence>
```

Reasonable-looking. It left every page **permanently invisible** after navigating.

**Why.** `AnimatePresence` works by keeping the old subtree mounted while it animates out. But Next's App Router doesn't remount the layout on navigation — it swaps `children` in place. So by the time `AnimatePresence` noticed the key changed, the DOM it held was already the _new_ page. It ran the exit animation over the new content, and `mode="wait"` meant it waited for that to finish before mounting a replacement — which never happened. Result: the new page, sitting at `opacity: 0`, present in the DOM and completely invisible.

The fix removes the possibility rather than tuning the timing:

```tsx
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const landingPath = useRef(pathname);
  const hasNavigated = useRef(false);
  if (pathname !== landingPath.current) hasNavigated.current = true;

  return (
    <div key={pathname} className={hasNavigated.current ? "animate-page-in" : undefined}>
      {children}
    </div>
  );
}
```

Changing `key` makes React discard the old element and mount a new one, which replays the CSS animation. And a CSS animation **ends at `opacity: 1` by itself** — no JavaScript has to finish for the page to be visible. The failure mode is structurally impossible now, not merely unlikely.

The `hasNavigated` ref handles a second bug found while fixing the first: the animation fills backwards, holding the element at `opacity: 0` until it starts. On the large CV page that left the screen blank for ~2 seconds on a cold load. So the animation is skipped on first render and only applies once you've actually navigated. `useRef` is the right tool because changing it must _not_ trigger a re-render.

**The lesson, and it's the reason this section exists:** I saw this bug during development — a near-blank screenshot right after clicking a nav link — and dismissed it as a screenshot timing artifact, because loading the URL directly worked fine. Direct loading was precisely the one check that couldn't catch it. Two verification paths that seem redundant often aren't, and the comment at the top of that file now says so explicitly.

### The sequel: the same wrapper broke `position: fixed`

The story has a second act, and it's a good one because the fix for the first bug _caused_ it.

The CSS animation originally slid the page up as it faded in: `transform: translateY(10px)` → `translateY(0)`. That looked fine. But the sidebars are `position: fixed`, and they live inside this wrapper. In CSS:

> An ancestor with a `transform`, `filter`, or `perspective` becomes the **containing block** for its `position: fixed` descendants.

Which means `fixed` silently stops meaning "relative to the viewport" and starts meaning "relative to that ancestor" — i.e. it behaves like `position: absolute` and **scrolls away with the page**.

The subtlety that makes it nasty: the animation ends at `translateY(0)`, which is visually nothing, but the computed value is `matrix(1, 0, 0, 1, 0, 0)` — the identity matrix — not `none`. It still creates the containing block, forever. And because the class is only applied _after_ a navigation, the sidebar was correctly fixed on a direct page load and broken the moment you clicked a nav link. Exactly the same shape as the first bug.

The fix is to animate opacity only:

```ts
// tailwind.config.ts
pageIn: {
  "0%": { opacity: "0" },
  "100%": { opacity: "1" },   // no transform, so no containing block
},
```

The generalisable lesson: `position: fixed` is not a local decision. It depends on every ancestor, so a purely visual change several levels up can break it without touching the element itself. If something fixed starts scrolling, walk up the tree looking for a transform — that's what the regression test now does automatically:

```ts
const transformedAncestor = await rail(page).evaluate((el) => {
  let node = el.parentElement;
  while (node && node !== document.documentElement) {
    const cs = getComputedStyle(node);
    if (cs.transform !== "none" || cs.filter !== "none" || cs.perspective !== "none") {
      return `${node.tagName.toLowerCase()} (transform: ${cs.transform})`;
    }
    node = node.parentElement;
  }
  return null;
});
expect(transformedAncestor).toBeNull();
```

And note what the _test_ got wrong the first time: it only ever did `page.goto(path)` — a direct load — then scrolled. It never navigated and then scrolled, which is the only sequence that fails. A test that exercises the wrong path gives you false confidence, which is worse than no test. There are now both.

## 3.5 Authentication

Passwords are never stored. What's stored is a **scrypt hash**:

```ts
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}
```

Three properties matter:

- **One-way.** You cannot get the password back from the hash.
- **Salted.** A random 16-byte salt per password means two people with the same password get different hashes, and precomputed rainbow tables are useless.
- **Deliberately slow.** scrypt is designed to be expensive in CPU _and memory_, so brute-forcing is costly. A plain `SHA-256` would be catastrophically fast to attack — billions of guesses per second on a GPU.

Verification is constant-time:

```ts
const actual = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
return crypto.timingSafeEqual(actual, expected);
```

A normal `===` on strings returns as soon as it finds a differing byte. Measure enough attempts and the timing differences leak the value one byte at a time. `timingSafeEqual` always takes the same time.

Sessions apply the same reasoning one level up. The cookie holds a random token; the **database stores only its SHA-256**:

```ts
const token = crypto.randomBytes(32).toString("hex");
createAdminSession(hashToken(token), expiresAt.toISOString());

cookies().set(SESSION_COOKIE, token, {
  httpOnly: true, // JavaScript can't read it
  sameSite: "lax", // not sent from other sites
  secure: process.env.NODE_ENV === "production", // HTTPS only in production
  expires: expiresAt,
});
```

So a database leak doesn't hand over working sessions — the attacker gets hashes, and can't reverse them into cookies. `httpOnly` means a cross-site scripting bug can't steal the session either.

## 3.6 Server actions, and why the check is where it is

The admin's save/delete operations are **server actions** — functions marked `"use server"` that a form can call directly, with Next handling the network round trip.

The security-critical part:

```ts
function requireAdmin(): string | null {
  return auth.isAuthenticated() ? null : "Not signed in.";
}

export async function deleteBlogPostAction(_prev: ActionResult, formData: FormData) {
  const denied = requireAdmin();
  if (denied) return { ok: false, error: denied }; // ← before anything else

  const slug = String(formData.get("slug") ?? "");
  if (!slug) return { ok: false, error: "Missing post." };

  deleteBlogPost(slug);
  revalidatePath("/blog");
  return { ok: true };
}
```

**A server action is a network endpoint.** It compiles to a URL that anything can POST to. The fact that the button is only rendered for logged-in users is irrelevant — that's a decoration on the client, and the client is under the attacker's control. So every action re-checks the session on the server, first, before reading or writing anything.

This isn't theoretical here. There's a test that logs in, deletes the session cookie while leaving the admin UI on screen, then clicks Delete. The server refuses and the data is untouched — verified, not assumed.

Note also that `lib/db.ts`'s write functions do **not** check authorization. That's intentional: authorization belongs at one boundary, and having it in both places invites the "I thought the other layer handled it" failure.

## 3.7 The GitHub import, and a real layout bug

The admin can paste a repo link and pull its metadata. Parsing accepts the forms people actually paste:

```ts
const patterns = [
  /^https?:\/\/(?:www\.)?github\.com\/([^/\s]+)\/([^/\s]+)/i, // web URL
  /^git@github\.com:([^/\s]+)\/([^/\s]+)$/i, // SSH remote
  /^([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)$/, // owner/repo
];
```

The fetch is defensive — a 10-second timeout, mapped error messages, and a refusal to publish anything non-public:

```ts
if (repo.private) {
  return { ok: false, error: "That repository is private - only public repos can be added." };
}
```

`whyBuilt` is deliberately left empty. GitHub can't know why you built something, and a placeholder would invite shipping a placeholder.

**The bug the tests caught here** is worth understanding because it's the same CSS rule as the sidebar. On a phone, this page scrolled sideways by 136px. The cause was the clone command:

```tsx
<code className="whitespace-nowrap overflow-x-auto">git clone https://github.com/...</code>
```

`whitespace-nowrap` means it can't wrap. `overflow-x-auto` should make it scroll inside its own box. It didn't — because the `<code>` sits inside a flex row, inside a flex column, inside a grid cell, and **flex and grid items default to `min-width: auto`**, meaning "never shrink below your content". So instead of the code scrolling, it stretched its parent, which stretched the card, which stretched the page.

The fix is `min-w-0` at all three levels:

```tsx
<article className="flex min-w-0 flex-col ...">        {/* grid item */}
  <div className="flex min-w-0 items-center ...">      {/* flex item */}
    <code className="min-w-0 overflow-x-auto whitespace-nowrap ...">
```

My first attempt only fixed the `<code>` and the page still overflowed by exactly the same 136px. Measuring each level of the chain — rather than guessing again — is what found the rest.

## 3.8 The chat widget

Two halves. The browser half holds the conversation and POSTs it:

```tsx
const response = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ messages: nextMessages }),
});
```

The server half validates, calls Claude, and returns text:

```ts
const response = await client.messages.create({
  model: "claude-opus-5",
  max_tokens: 1024,
  system: buildCvSystemPrompt(),
  messages: messages as Anthropic.MessageParam[],
});
```

The interesting piece is `buildCvSystemPrompt()`. Rather than writing the assistant's knowledge by hand, it's assembled from the same data the site renders — the CV files plus the database:

```ts
const githubProjects = getGithubProjects();
const blogPosts = getBlogPosts();
// ...then formatted into one long instruction string
```

So when you add a blog post through `/admin`, the assistant knows about it on the next question. There is no second copy of your CV to keep in sync — which is the kind of duplication that's always correct on day one and wrong by month three.

When no API key is set it degrades politely rather than erroring:

```ts
if (!process.env.ANTHROPIC_API_KEY) {
  return NextResponse.json(
    { error: "The AI assistant isn't configured yet - please use the contact form instead." },
    { status: 503 },
  );
}
```

That's also what makes the chat testable without spending money — the test server runs with the key blanked, so the path is deterministic.

## 3.9 The tests, and why `toBeVisible()` isn't enough

108 Playwright tests, ~2 minutes. The single most important piece is this helper:

```ts
export async function effectiveOpacity(locator: Locator): Promise<number> {
  return locator.evaluate((el) => {
    let opacity = 1;
    let node: Element | null = el;

    while (node) {
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden") return 0;
      opacity *= Number.parseFloat(style.opacity || "1"); // multiply through ancestors
      node = node.parentElement;
    }
    return opacity;
  });
}
```

**Playwright's built-in `toBeVisible()` passes on an element at `opacity: 0`.** It checks layout — is it in the DOM, does it have a size, is it not `display:none` — and opacity isn't part of that. Which means the page-transition bug in 3.4, where every page was fully rendered and completely invisible, would have sailed through a suite of `toBeVisible()` assertions.

So `expectFullyVisible()` asserts opacity too, multiplied through every ancestor — because in that bug the transparent element was a _wrapper_, not the content itself.

The suite is also carefully isolated. It runs its own production build on port 3100 with:

```ts
env: {
  PORTFOLIO_DB_PATH: "db/e2e-test.db",       // throwaway DB, deleted each run
  ADMIN_PASSWORD: "playwright-e2e-password", // not your real password
  ANTHROPIC_API_KEY: "",                     // no billed API calls
}
```

And it runs in three ordered stages, because every test shares one database and one server process:

```ts
{ name: "pages",    testMatch: /[\\/](cv|blog|projects|...)\.spec\.ts$/ },
{ name: "admin",    testMatch: /[\\/]admin-[a-z]+\.spec\.ts$/,  dependencies: ["pages"] },
{ name: "security", testMatch: /[\\/]security\.spec\.ts$/,      dependencies: ["admin"] },
```

Read-only tests first (they assert against pristine seed data), then the tests that write, then security last — because the rate-limit test deliberately locks the login for the rest of the run.

Those `[\\/]...$` anchors are there because of a bug in my own config: unanchored, `/projects\.spec\.ts/` also matches `admin-projects.spec.ts`, so the admin specs were silently running twice, in the wrong stage. Everything still passed — by luck.

---

# Part 4 — Five things I'd improve

An honest self-review. These are real weaknesses in what I built, roughly in order of how much they'd matter in production.

### 1. `/api/chat` is an unauthenticated endpoint that spends your money

Anyone who finds the URL can POST to it in a loop. Each request is a billed Anthropic API call, and there is no per-IP rate limit, no CAPTCHA, and no daily cap — only a check that the message list is well-formed and under 20 turns.

I verified this: the only rate-limit code in that route _handles_ Anthropic's error, it doesn't prevent your own endpoint from being hammered.

**Fix:** add a per-IP token bucket in front of the route, and a hard daily spend ceiling that fails closed. Even a crude in-memory limiter would raise the bar enormously. If the site ever goes public with a real API key, I'd do this before anything else on this list.

### 2. Almost the whole site is invisible without JavaScript

The entrance animations start at `initial={{ opacity: 0 }}`, and that inline style is in the server-rendered HTML. I counted **39 elements shipped at `opacity: 0`** on the CV page. If JavaScript fails to load, is blocked, or errors during hydration, a visitor sees a nearly blank page.

This is the same failure mode as the transition bug in 3.4 — content present, invisible — just triggered differently. Search engines generally execute JavaScript now, so the SEO risk is moderate rather than severe, but the robustness risk is real.

**Fix:** the same approach that fixed the page transition — CSS-driven animations that _end_ at `opacity: 1`, so the final state doesn't depend on JavaScript running. Or wrap the reveal in a `@media (prefers-reduced-motion)` / `.no-js` fallback that renders content visible by default.

### 3. The login throttle is in-memory and per-process

From `lib/auth.ts`, and I flagged it in a comment at the time:

```ts
const attempts = new Map<string, { count: number; firstAt: number }>();
```

Two consequences. It resets on every restart, so anything that restarts the server — a deploy, a crash, or a crash an attacker can _cause_ — clears the lockout. And it's per-process, so running two instances behind a load balancer doubles the allowed guesses.

It also uses one shared bucket for all attempts rather than per-IP, which is the right call for a single-user admin (it can't be evaded by rotating IPs) but does mean an attacker can lock _you_ out — a denial of service against yourself.

**Fix:** move attempt counters into SQLite, where they survive restarts and are shared across processes. It's a small table and a few queries.

### 4. There is no schema migration path

`lib/db.ts` runs `CREATE TABLE IF NOT EXISTS`. That creates a _new_ database correctly and does nothing at all to an existing one. Add a field to `BlogPost` today and the column simply won't exist in your current database — reads return `undefined` and writes fail.

Right now the only way forward is `npm run db:reset`, which throws away every post and repo you've edited **and** your admin password.

This connects to a second wart I'd fix at the same time: `data/blogPosts.ts` and `data/githubProjects.ts` look like the content but are only _seed_ data, ignored once the database exists. That's genuinely confusing, and I had to document it in three places — usually a sign the design, not the docs, is the problem.

**Fix:** a small numbered migration system — a `schema_version` table and an ordered list of migration functions applied on startup. Perhaps 40 lines, and it makes the database safe to evolve.

### 5. The dialogs aren't keyboard- or screen-reader-complete

The chat panel is marked `role="dialog"`, which promises assistive technology certain behaviour that isn't implemented:

- Focus isn't moved into the panel when it opens, or returned to the button when it closes.
- Focus isn't trapped — tabbing walks out of the "dialog" into the page behind it.
- `Escape` doesn't close it.

The mobile menu has the same gaps. The rest of the accessibility work is decent — `aria-current` on navigation, `aria-expanded` on the toggle, real labels on every form field, alt text on images — which makes these omissions more conspicuous, not less.

**Fix:** a small `useDialog` hook handling focus-in / focus-restore / focus-trap / Escape, shared by the chat panel and the mobile menu. It's a well-trodden problem with well-known solutions.

### Also worth noting

Two smaller things that didn't make the top five: there's **no CI**, so the tests only run when someone remembers to run them (a GitHub Action on push would be ~15 lines); and the **contact form doesn't actually send anything** — it validates and logs to the server console, which is documented but would be an unpleasant surprise if you assumed otherwise and a real opportunity went to `console.log`.

---

# Appendix — commands

```bash
npm install          # install dependencies (first time, or after pulling)
npm run dev          # development server at localhost:3000, hot reload
npm run build        # production build; also type-checks everything
npm run start        # serve the production build
npm run lint         # static analysis
npm run format       # auto-format with Prettier
npm test             # the full Playwright suite
npm run test:ui      # Playwright's interactive mode - best for debugging
npm run test:offline # skip the tests that call the real GitHub API
npm run db:reset     # delete the database (also clears the admin password)
```

## Glossary

| Term                 | Meaning                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------- |
| **Component**        | A function returning UI. The unit of composition in React.                                  |
| **Props**            | The arguments passed into a component.                                                      |
| **State**            | Data that changes and triggers a re-render when it does.                                    |
| **Hook**             | A `use*` function adding capability to a component (`useState`, `useEffect`).               |
| **JSX**              | HTML-like syntax inside JavaScript; compiles to function calls.                             |
| **Hydration**        | The browser attaching JavaScript to server-rendered HTML to make it interactive.            |
| **Server Component** | Runs only on the server; its code never reaches the browser. The default.                   |
| **Client Component** | Marked `"use client"`; ships to the browser and can be interactive.                         |
| **Server Action**    | A server function a form can call directly. It is a network endpoint — always authorize it. |
| **Route**            | A URL, defined by a folder containing `page.tsx`.                                           |
| **Migration**        | A script that changes a database's schema. This project doesn't have any (see Part 4.4).    |
| **E2E test**         | A test driving a real browser against the whole running stack.                              |
