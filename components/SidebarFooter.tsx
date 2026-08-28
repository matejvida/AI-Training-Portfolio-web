import Link from "next/link";
import { Linkedin, Mail, ShieldCheck } from "lucide-react";
import { profile } from "@/data/profile";

/**
 * The availability line and contact icons pinned to the bottom of the section
 * sidebar. Shared by all three public pages so the links to email, LinkedIn,
 * and the admin area are reachable from anywhere on the site, not only the CV.
 *
 * `SectionSidebar` renders this as a `shrink-0` block after a `flex-1` nav, so
 * it sits against the bottom of the fixed rail and stays there while the item
 * list scrolls.
 */
export function SidebarFooter() {
  const iconLink =
    "rounded-md border border-white/10 p-2 text-slate-400 transition-colors hover:border-accent-500/40 hover:text-accent-400";

  return (
    <>
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
        Open to new engagements
      </div>
      <div className="flex gap-3">
        <a href={`mailto:${profile.email}`} aria-label="Email" title="Email" className={iconLink}>
          <Mail size={16} />
        </a>
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          title="LinkedIn"
          className={iconLink}
        >
          <Linkedin size={16} />
        </a>
        {/* Visible entry point to /admin, added for demoing. Remove this link
            before going live if you'd rather keep the admin area unadvertised -
            it is password-protected either way. */}
        <Link href="/admin" aria-label="Admin" title="Admin" className={iconLink}>
          <ShieldCheck size={16} />
        </Link>
      </div>
    </>
  );
}
