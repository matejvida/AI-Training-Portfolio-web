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
  "Technical project & program management for software delivery teams of any size",
  "Engineering management: hiring, mentoring, and career development for developers",
  "Client-facing delivery ownership: scoping, staffing, budgeting, and risk management",
  "Process and standards setup for growing engineering teams (git, code review, CI/CD)",
  "Android/mobile architecture consulting and code review",
  "Cross-team, cross-timezone coordination for complex, multi-workstream programs",
];

export const valueProps: { title: string; detail: string }[] = [
  {
    title: "Speaks both languages",
    detail:
      "Started as a hands-on Android, Java, and PHP developer before moving into management - so I can read a technical roadmap and a budget spreadsheet with equal fluency.",
  },
  {
    title: "Scales in both directions",
    detail:
      "Comfortable running a lean 2-person startup team or a 40-person enterprise program across three continents (NBCUniversal, Vizio) at the same time.",
  },
  {
    title: "Owns the full lifecycle",
    detail:
      "Track record of taking projects from first scoping conversation through architecture, delivery, and multi-year maintenance - several client relationships lasted 5-8 years.",
  },
  {
    title: "Builds the process, not just the product",
    detail:
      "As CTO, established the coding standards, git conventions, and delivery processes that let a rebuilding studio scale predictably again.",
  },
  {
    title: "Formally trained, practically tested",
    detail:
      "Certified ScrumMaster and Scrum Product Owner plus an Executive Leadership program, backed by 14+ years of applying it under real client pressure.",
  },
  {
    title: "Broad domain fluency",
    detail:
      "Delivered production work in FinTech, media & streaming, telecom, retail, and AR/VR - cutting the ramp-up time on a new domain.",
  },
];
