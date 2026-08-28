/**
 * Skill groups shown in the Skills section, and the value proposition
 * content shown in the "Why work with me" section - both derived from
 * the CV's skills list and 14-year career narrative.
 */
export type SkillGroup = {
  category: string;
  items: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    category: "Leadership & Delivery",
    items: [
      "Technical Project Management",
      "Engineering Management",
      "Agile / Scrum / Kanban",
      "Risk & Budget Management",
      "Stakeholder Communication",
      "People Development",
    ],
  },
  {
    category: "Engineering",
    items: [
      "Android (Java/Kotlin)",
      "JavaScript / Node.js",
      "Next.js / Angular",
      "PHP",
      "Scala",
      "REST APIs",
    ],
  },
  {
    category: "DevOps & Cloud",
    items: ["AWS", "Azure", "Docker", "Jenkins", "GitLab CI", "Linux"],
  },
  {
    category: "Tools & Process",
    items: ["JIRA", "Confluence", "Slack", "Trello", "Git", "Continuous Integration"],
  },
  {
    category: "Domain Experience",
    items: [
      "FinTech & Investment",
      "Media & Streaming",
      "Telecom",
      "Retail & eCommerce",
      "Mobile",
      "AR / VR",
    ],
  },
];

export const deliverables: string[] = [
  "Technical project and program management, from a single squad to a 40-person multi-workstream program",
  "Engineering management: mentoring, career development, and growing people into senior roles",
  "Client-facing delivery ownership - scoping, estimation, staffing, budget, and risk",
  "Engineering process for teams that have outgrown ad hoc: git workflow, code review, CI/CD, definition of done",
  "Android and mobile architecture review and consulting",
  "Coordination across time zones, vendors, and client-side teams that don't report to you",
  "Rescuing projects that are late, over budget, or short on a clear owner",
];

export const valueProps: { title: string; detail: string }[] = [
  {
    title: "I was an engineer first",
    detail:
      "Nine years shipping production Android, Java, PHP, and JavaScript before I managed anyone. Estimates get a second opinion, architecture reviews get a real one, and engineers don't have to translate their work for me.",
  },
  {
    title: "Comfortable at either scale",
    detail:
      "A two-person mobile team for a Japanese scooter maker and a 40-person, three-workstream program for NBCUniversal are different jobs. I've done both, and I don't run the small one like the big one.",
  },
  {
    title: "I stay for the whole thing",
    detail:
      "Scoping, architecture, delivery, then the years of maintenance nobody puts on a slide. Several client relationships I ran lasted five to eight years, which means I lived with my own decisions long enough to learn from them.",
  },
  {
    title: "I build the process too",
    detail:
      "At C-level I wrote the code conventions, git workflow, and project lifecycle that took a studio from firefighting back to predictable delivery after it had halved in size.",
  },
  {
    title: "Trained, then tested",
    detail:
      "Certified ScrumMaster, Certified Scrum Product Owner, and a Mini MBA in executive leadership - all of it applied since under real budgets, real deadlines, and real clients.",
  },
  {
    title: "Domains I already speak",
    detail:
      "Production work in finance and investment, media and streaming, telecom, retail, and AR/VR. A new domain costs me weeks of ramp-up, not months.",
  },
];
