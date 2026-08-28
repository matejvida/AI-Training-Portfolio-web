"use client";

import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { ArrowLeft, Lock } from "lucide-react";
import { loginAction, type ActionResult } from "./actions";

const initial: ActionResult = { ok: false };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-md bg-accent-500 px-4 py-2.5 text-sm font-medium text-base-950 transition-colors hover:bg-accent-400 disabled:opacity-50"
    >
      {pending ? "Checking..." : "Sign in"}
    </button>
  );
}

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, formAction] = useFormState(loginAction, initial);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-sm flex-col justify-center">
      <div className="glass-card rounded-xl p-6">
        <div className="mb-5 flex items-center gap-2">
          <Lock size={18} className="text-accent-400" />
          <h1 className="text-lg font-semibold text-slate-100">Admin</h1>
        </div>

        {configured ? (
          <form action={formAction} className="space-y-4">
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm text-slate-400">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                autoFocus
                className="w-full rounded-md border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-slate-100 outline-none transition-colors focus:border-accent-500/60"
              />
            </div>
            <SubmitButton />
            {state.error && <p className="text-sm text-red-400">{state.error}</p>}
          </form>
        ) : (
          <div className="space-y-2 text-sm text-slate-400">
            <p>The admin area isn&apos;t set up yet.</p>
            <p>
              Set <code className="text-accent-400">ADMIN_PASSWORD</code> in{" "}
              <code className="text-accent-400">.env.local</code> and restart the server. It is hashed into
              the database the first time you sign in, and you can change it from here afterwards.
            </p>
          </div>
        )}
      </div>

      {/* The global top nav is hidden on /admin, so this is the way back. */}
      <p className="mt-6 text-center text-sm text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1.5 transition-colors hover:text-accent-400">
          <ArrowLeft size={14} />
          Return to the main page
        </Link>
      </p>
    </div>
  );
}
