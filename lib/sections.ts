/**
 * Single source of truth for the one-page navigation: order, ids, and
 * labels used by both the sidebar and the page sections.
 */
export type SectionId = "about" | "career" | "projects" | "skills" | "value" | "contact";

export type SectionMeta = {
  id: SectionId;
  label: string;
  icon: "user" | "briefcase" | "folder" | "code" | "star" | "mail";
};

export const sections: SectionMeta[] = [
  { id: "about", label: "About", icon: "user" },
  { id: "career", label: "Career", icon: "briefcase" },
  { id: "projects", label: "Projects", icon: "folder" },
  { id: "skills", label: "Skills", icon: "code" },
  { id: "value", label: "Why Me", icon: "star" },
  { id: "contact", label: "Contact", icon: "mail" },
];
