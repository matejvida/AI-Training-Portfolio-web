"use client";

import { useEffect, useState } from "react";

/**
 * Tracks which section is currently most visible in the viewport so a sidebar
 * can highlight the active nav item as the user scrolls. Generic over the id
 * type so it works for both the CV page's fixed section ids and the blog
 * page's post slugs.
 */
export function useActiveSection<T extends string>(sectionIds: T[]): T | undefined {
  const [activeId, setActiveId] = useState<T | undefined>(sectionIds[0]);

  // Callers usually build this array inline (e.g. `posts.map(p => p.slug)`),
  // which is a new array identity on every render - key the effect on the
  // contents instead so it doesn't re-subscribe on each render.
  const idsKey = sectionIds.join("|");

  useEffect(() => {
    const ids = idsKey ? (idsKey.split("|") as T[]) : [];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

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

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [idsKey]);

  return activeId;
}
