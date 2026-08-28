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
      "Lead delivery for enterprise clients - NBCUniversal, Vizio, WPP - across teams of up to 40 engineers and QAs spanning three continents.",
      "Own the plan, the budget, and the risk register, and report progress daily both internally and to the client.",
      "Ramp teams up and down against changing scope, and run career development for the engineers on them.",
    ],
  },
  {
    period: "2019 - 2023",
    role: "CTO",
    company: "Clover Studio Ltd.",
    location: "Zagreb, Croatia",
    description: [
      "Set the company-wide engineering standards - code conventions, git workflow, and project lifecycle - that made delivery repeatable after the company had halved in size.",
      "Owned the European portfolio, and travelled to the US West Coast to deepen the client relationships the business depended on.",
      "Kept a hand in the work through senior code review and Android architecture consulting.",
    ],
  },
  {
    period: "2016 - 2019",
    role: "Project Manager / Lead Technical PM",
    company: "Clover Studio Ltd.",
    location: "Zagreb, Croatia",
    description: [
      "Ran client-facing delivery for long-running international accounts across mobile, web, and VR/AR - clients in Silicon Valley, Switzerland, and Japan.",
      "Built and mentored teams of up to 8 engineers, QA, and design, from first scoping call through production and into maintenance.",
      "Carried a development workload alongside the management one for several of these years - the reason estimates from my teams tended to hold.",
    ],
  },
  {
    period: "Dec 2011 - 2016",
    role: "Software Developer",
    company: "Clover Studio Ltd.",
    location: "Zagreb, Croatia",
    description: [
      "Senior Android developer (Java, Kotlin), after starting out in Java web, PHP, and JavaScript.",
      "Owned architecture and wrote the specifications clients signed off on - which meant knowing what was buildable, and at what cost, before promising it.",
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
