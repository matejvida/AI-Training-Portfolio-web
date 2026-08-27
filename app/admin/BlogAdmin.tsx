"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormState, useFormStatus } from "react-dom";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { BlogPost } from "@/data/blogPosts";
import { deleteBlogPostAction, saveBlogPostAction, type ActionResult } from "./actions";

const initial: ActionResult = { ok: false };

function SaveButton({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md bg-accent-500 px-4 py-2 text-sm font-medium text-base-950 transition-colors hover:bg-accent-400 disabled:opacity-50"
    >
      {pending ? "Saving..." : editing ? "Update post" : "Create post"}
    </button>
  );
}

const field =
  "w-full rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-100 outline-none transition-colors focus:border-accent-500/60";
const label = "mb-1.5 block text-sm text-slate-400";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function BlogAdmin({ posts }: { posts: BlogPost[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [saveState, saveAction] = useFormState(saveBlogPostAction, initial);
  const [deleteState, deleteAction] = useFormState(deleteBlogPostAction, initial);
  const formRef = useRef<HTMLFormElement>(null);

  // Re-fetch the server-rendered list after a successful write.
  useEffect(() => {
    if (saveState.ok) {
      router.refresh();
      setEditing(null);
      formRef.current?.reset();
    }
  }, [saveState, router]);

  useEffect(() => {
    if (deleteState.ok) router.refresh();
  }, [deleteState, router]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
      <section>
        <h2 className="mb-4 font-mono text-sm uppercase tracking-widest text-accent-400">
          Posts ({posts.length})
        </h2>
        <div className="space-y-2">
          {posts.length === 0 && <p className="text-sm text-slate-500">No posts yet.</p>}
          {posts.map((post) => (
            <div
              key={post.slug}
              className={`flex items-center justify-between gap-3 rounded-md border px-3 py-2 ${
                editing?.slug === post.slug
                  ? "border-accent-500/40 bg-accent-500/5"
                  : "border-white/10 bg-white/[0.02]"
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-sm text-slate-200">{post.title}</p>
                <p className="truncate text-xs text-slate-500">
                  {post.publishedAt} · {post.slug}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setEditing(post)}
                  aria-label={`Edit ${post.title}`}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-white/5 hover:text-accent-400"
                >
                  <Pencil size={15} />
                </button>
                <form action={deleteAction}>
                  <input type="hidden" name="slug" value={post.slug} />
                  <button
                    type="submit"
                    aria-label={`Delete ${post.title}`}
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
            {editing ? "Edit post" : "New post"}
          </h2>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                formRef.current?.reset();
              }}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
            >
              <Plus size={13} /> New instead
            </button>
          )}
        </div>

        {/* Keyed so switching between posts resets the uncontrolled inputs. */}
        <form ref={formRef} key={editing?.slug ?? "new"} action={saveAction} className="space-y-3">
          <div>
            <label className={label} htmlFor="title">
              Title
            </label>
            <input id="title" name="title" required defaultValue={editing?.title} className={field} />
          </div>

          <div>
            <label className={label} htmlFor="slug">
              Slug <span className="text-slate-600">(blank = from title)</span>
            </label>
            <input id="slug" name="slug" defaultValue={editing?.slug} className={field} />
          </div>

          <div>
            <label className={label} htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={2}
              defaultValue={editing?.description}
              className={`${field} resize-none`}
            />
          </div>

          <div>
            <label className={label} htmlFor="body">
              Body
            </label>
            <textarea
              id="body"
              name="body"
              rows={6}
              defaultValue={editing?.body}
              className={`${field} resize-y`}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="publishedAt">
                Published (YYYY-MM-DD)
              </label>
              <input
                id="publishedAt"
                name="publishedAt"
                required
                defaultValue={editing?.publishedAt ?? today()}
                className={field}
              />
            </div>
            <div>
              <label className={label} htmlFor="readingMinutes">
                Reading minutes
              </label>
              <input
                id="readingMinutes"
                name="readingMinutes"
                type="number"
                min={1}
                max={120}
                required
                defaultValue={editing?.readingMinutes ?? 5}
                className={field}
              />
            </div>
          </div>

          <div>
            <label className={label} htmlFor="coverImage">
              Cover image <span className="text-slate-600">(local path under /public)</span>
            </label>
            <input
              id="coverImage"
              name="coverImage"
              defaultValue={editing?.coverImage ?? "/blog/cover-1.svg"}
              className={field}
            />
          </div>

          <div>
            <label className={label} htmlFor="coverAlt">
              Cover alt text
            </label>
            <input id="coverAlt" name="coverAlt" defaultValue={editing?.coverAlt} className={field} />
          </div>

          <div>
            <label className={label} htmlFor="tags">
              Tags <span className="text-slate-600">(comma separated)</span>
            </label>
            <input id="tags" name="tags" defaultValue={editing?.tags.join(", ")} className={field} />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <SaveButton editing={Boolean(editing)} />
            {saveState.error && <p className="text-sm text-red-400">{saveState.error}</p>}
          </div>
        </form>
      </section>
    </div>
  );
}
