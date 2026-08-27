/**
 * Career timeline (reverse chronological) and education/certifications,
 * sourced from the CV and LinkedIn export.
 */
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
    description: [
      "Lead delivery for enterprise clients (NBCUniversal, Vizio, WPP) across teams of up to 40 engineers and QAs spanning multiple time zones.",
      "Own project planning, budget and risk tracking, and the day-to-day connection point between developers and client stakeholders.",
      "Drive ramp-up/ramp-down staffing decisions and individual career development for engineers.",
    ],
  },
  {
    period: "2019 - 2023",
    role: "CTO",
    company: "Clover Studio Ltd.",
    location: "Zagreb, Croatia",
    description: [
      "Set company-wide engineering standards: code conventions, git workflow, and project lifecycle process.",
      "Represented the company with US-based clients on the West Coast to build long-term relationships.",
      "Continued senior code review and Android/mobile consulting alongside management duties.",
    ],
  },
  {
    period: "2016 - 2019",
    role: "Project Manager / Lead Technical PM",
    company: "Clover Studio Ltd.",
    location: "Zagreb, Croatia",
    description: [
      "Managed client-facing delivery for long-running international accounts across mobile, web, and VR/AR projects.",
      "Built and mentored teams of up to 8 engineers, QA, and designers from scoping through production and maintenance.",
    ],
  },
  {
    period: "Dec 2011 - 2016",
    role: "Software Developer",
    company: "Clover Studio Ltd.",
    location: "Zagreb, Croatia",
    description: [
      "Senior Android developer (Java, Kotlin), with earlier work in Java web, PHP, and JavaScript.",
      "Owned architecture decisions and client specification work on early studio projects.",
    ],
  },
];

export type EducationEntry = {
  period: string;
  title: string;
  institution: string;
};

export const education: EducationEntry[] = [
  {
    period: "2008 - 2011",
    title: "Bachelor of Engineering in Computing",
    institution: "Zagreb University of Applied Sciences",
  },
  {
    period: "2004 - 2008",
    title: "Computer Technician",
    institution: "Technical High School, Kutina, Croatia",
  },
];

export type CertificationEntry = {
  year: string;
  title: string;
  issuer: string;
};

export const certifications: CertificationEntry[] = [
  { year: "2023", title: "Mini MBA - Executive Leadership", issuer: "Mirakul" },
  { year: "2020", title: "Certified Scrum Product Owner (CSPO)", issuer: "Scrum Alliance" },
  { year: "2019", title: "Certified ScrumMaster (CSM)", issuer: "Scrum Alliance" },
];
