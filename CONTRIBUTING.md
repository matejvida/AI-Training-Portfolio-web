# Contributing

This is a personal portfolio site, so "contributing" mostly means "making a change and confirming it still works." This guide covers both a human editor and an AI assistant making changes.

## Making a content change

Most updates (new project, updated bio, new skill) only require editing a file under `data/`:

1. Edit the relevant file in `data/` (see the table in `README.md`).
2. Run `npm run dev` and check the change in the browser.
3. Run `npm run build` to confirm nothing broke.

## Making a code change

1. Read `docs/CODING_STANDARDS.md` first.
2. Keep the change as small as the task allows - this codebase favors simplicity over abstraction.
3. Run `npm run lint` and `npm run build` before considering the change done.
4. If you changed layout, spacing, or animations, check the result in the browser at both a desktop and a mobile width.

## Commit messages

Use short, imperative commit messages describing the _why_ when it isn't obvious, e.g.:

```
Add certifications block to career section
Fix mobile hero being pushed below the fold
```

## Reporting issues to yourself

There's no issue tracker for a project this size - if you spot something wrong while making an unrelated change, either fix it in the same commit (if trivial) or leave a short note for the next session rather than a `// TODO` comment in code.
