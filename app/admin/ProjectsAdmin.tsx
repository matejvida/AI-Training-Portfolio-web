"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormState, useFormStatus } from "react-dom";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import type { GithubProject } from "@/data/githubProjects";
import {
  deleteGithubProjectAction,
  fetchRepoAction,
  saveGithubProjectAction,
  type ActionResult,
} from "./actions";

const initial: ActionResult = { ok: false };
const initialFetch: { ok: boolean; error?: string; project?: GithubProject } = { ok: false };

const field =
  "w-full rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-100 outline-none transition-colors focus:border-accent-500/60";
const label = "mb-1.5 block text-sm text-slate-400";

function FetchButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex shrink-0 items-center gap-2 rounded-md border border-accent-500/40 px-3 py-2 text-sm text-accent-400 transition-colors hover:bg-accent-500/10 disabled:opacity-50"
    >
      <Download size={15} />
      {pending ? "Fetching..." : "Fetch"}
    </button>
  );
}

function SaveButton({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md bg-accent-500 px-4 py-2 text-sm font-medium text-base-950 transition-colors hover:bg-accent-400 disabled:opacity-50"
    >
      {pending ? "Saving..." : editing ? "Update project" : "Add project"}
    </button>
  );
}

export function ProjectsAdmin({ projects }: { projects: GithubProject[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState<GithubProject | null>(null);
  const [fetchState, runFetch] = useFormState(fetchRepoAction, initialFetch);
  const [saveState, saveAction] = useFormState(saveGithubProjectAction, initial);
  const [deleteState, deleteAction] = useFormState(deleteGithubProjectAction, initial);
  const formRef = useRef<HTMLFormElement>(null);

  // A draft can come from either "Edit" on a saved project or a fresh GitHub
  // import - only the former is an update, so the labels shouldn't claim so.
  const isExisting = Boolean(draft && projects.some((p) => p.slug === draft.slug));

  // A successful lookup prefills the form; the author still reviews it and
  // writes "why I built it" before saving.
  useEffect(() => {
    if (fetchState.ok && fetchState.project) setDraft(fetchState.project);
  }, [fetchState]);

  useEffect(() => {
    if (saveState.ok) {
      router.refresh();
      setDraft(null);
      formRef.current?.reset();
    }
  }, [saveState, router]);

  useEffect(() => {
    if (deleteState.ok) router.refresh();
  }, [deleteState, router]);

  return (
    <div className="space-y-8">
      <section className="glass-card rounded-xl p-5">
        <h2 className="mb-1 font-mono text-sm uppercase tracking-widest text-accent-400">
          Import from GitHub
        </h2>
        <p className="mb-4 text-sm text-slate-400">
          Paste a public repository link and pull its title, description, and tech stack automatically.
        </p>
        <form action={runFetch} className="flex gap-2">
          <input
            name="repoUrl"
            placeholder="https://github.com/owner/repo"
            aria-label="Public repository URL"
            className={field}
          />
          <FetchButton />
        </form>
        {fetchState.error && <p className="mt-3 text-sm text-red-400">{fetchState.error}</p>}
        {fetchState.ok && (
          <p className="mt-3 text-sm text-emerald-400">
            Loaded. Review the fields below, add why you built it, then save.
          </p>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <section>
          <h2 className="mb-4 font-mono text-sm uppercase tracking-widest text-accent-400">
            Projects ({projects.length})
          </h2>
          <div className="space-y-2">
            {projects.length === 0 && <p className="text-sm text-slate-500">No projects yet.</p>}
            {projects.map((project) => (
              <div
                key={project.slug}
                className={`flex items-center justify-between gap-3 rounded-md border px-3 py-2 ${
                  draft?.slug === project.slug
                    ? "border-accent-500/40 bg-accent-500/5"
                    : "border-white/10 bg-white/[0.02]"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-slate-200">{project.title}</p>
                  <p className="truncate text-xs text-slate-500">{project.githubUrl}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => setDraft(project)}
                    aria-label={`Edit ${project.title}`}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-white/5 hover:text-accent-400"
                  >
                    <Pencil size={15} />
                  </button>
                  <form action={deleteAction}>
                    <input type="hidden" name="slug" value={project.slug} />
                    <button
                      type="submit"
                      aria-label={`Delete ${project.title}`}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-white/5 hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
          {deleteState.error && <p className="mt-3 text-sm text-red-400">{deleteState.error}</p>}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-sm uppercase tracking-widest text-accent-400">
              {isExisting ? "Edit project" : "New project"}
            </h2>
            {draft && (
              <button
                type="button"
                onClick={() => {
                  setDraft(null);
                  formRef.current?.reset();
                }}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
              >
                <Plus size={13} /> Clear form
              </button>
            )}
          </div>

          <form ref={formRef} key={draft?.slug ?? "new"} action={saveAction} className="space-y-3">
            <div>
              <label className={label} htmlFor="p-title">
                Title
              </label>
              <input id="p-title" name="title" required defaultValue={draft?.title} className={field} />
            </div>

            <div>
              <label className={label} htmlFor="p-slug">
                Slug <span className="text-slate-600">(blank = from title)</span>
              </label>
              <input id="p-slug" name="slug" defaultValue={draft?.slug} className={field} />
            </div>

            <div>
              <label className={label} htmlFor="p-description">
                Description
              </label>
              <textarea
                id="p-description"
                name="description"
                rows={2}
                defaultValue={draft?.description}
                className={`${field} resize-none`}
              />
            </div>

            <div>
              <label className={label} htmlFor="p-whyBuilt">
                Why I built it
              </label>
              <textarea
                id="p-whyBuilt"
                name="whyBuilt"
                rows={3}
                defaultValue={draft?.whyBuilt}
                placeholder="GitHub can't know this - write it yourself."
                className={`${field} resize-none`}
              />
            </div>

            <div>
              <label className={label} htmlFor="p-techStack">
                Tech stack <span className="text-slate-600">(comma separated)</span>
              </label>
              <input
                id="p-techStack"
                name="techStack"
                defaultValue={draft?.techStack.join(", ")}
                className={field}
              />
            </div>

            <div>
              <label className={label} htmlFor="p-githubUrl">
                GitHub URL
              </label>
              <input
                id="p-githubUrl"
                name="githubUrl"
                required
                defaultValue={draft?.githubUrl}
                className={field}
              />
            </div>

            <div>
              <label className={label} htmlFor="p-cloneCommand">
                Clone command
              </label>
              <input
                id="p-cloneCommand"
                name="cloneCommand"
                defaultValue={draft?.cloneCommand}
                className={field}
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <SaveButton editing={isExisting} />
              {saveState.error && <p className="text-sm text-red-400">{saveState.error}</p>}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
