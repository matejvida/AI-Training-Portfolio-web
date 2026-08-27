/**
 * Notable projects, sourced from the CV "Notable project" section.
 * `link` is optional - omit for NDA-protected engagements.
 */
export type Project = {
  name: string;
  period: string;
  client: string;
  summary: string;
  role: string;
  scale: string;
  tags: string[];
  link?: string;
};

export const projects: Project[] = [
  {
    name: "NBCUniversal - Order Management System",
    period: "2024 - Present",
    client: "Global Logic",
    summary:
      "A 40-person team delivering 3 integrated systems that power dynamic advertising across NBCU's streaming platforms and social channels, connecting to Salesforce, SAP, Google Ad Manager, and Freewheel.",
    role: "Main Technical Project Manager - progress tracking, risk management, cross-team coordination, and staffing.",
    scale: "40-person team, 3 concurrent workstreams",
    tags: ["Program Management", "Enterprise Integration", "AdTech"],
    link: "https://www.nbcuniversal.com/",
  },
  {
    name: "Vizio - Embedded Media Player",
    period: "2024",
    client: "Global Logic",
    summary:
      "An embedded ES media player integrating with Netflix, Disney+, and HBO on Vizio TVs, built with distributed teams in Dallas and Taiwan using remote test labs.",
    role: "Technical Project Manager coordinating a 17-person engineering and QA team.",
    scale: "17 engineers, 3 continents",
    tags: ["Embedded Systems", "Media Tech", "Cross-timezone Delivery"],
    link: "https://www.vizio.com/en/home",
  },
  {
    name: "Instibase",
    period: "2020 - Present",
    client: "Clover Studio",
    summary:
      "A web platform handling interviews and due-diligence workflows for institutional investors and asset managers, with security and UX as the core design constraints.",
    role: "Managed a team of up to 6 developers, QA, and a designer end-to-end: scoping, build, testing, and maintenance.",
    scale: "EUR 100k+ delivered, ongoing",
    tags: ["FinTech", "Security", "Full Lifecycle Ownership"],
    link: "https://instibase.com/",
  },
  {
    name: "Hyrock",
    period: "2021 - Present",
    client: "Clover Studio",
    summary:
      "Office digitalisation platform for a Swiss high-value mortgage provider, taken from initial sketches through production and into ongoing feature development.",
    role: "Managed a team that scaled from 8 down to 3 developers, QA, and design as the project matured.",
    scale: "EUR 300k+ delivered, ongoing",
    tags: ["FinTech", "Web Platform", "Team Scaling"],
    link: "https://www.hyrock.ch/",
  },
  {
    name: "Zeality",
    period: "2015 - 2023",
    client: "Clover Studio",
    summary:
      "A VR/AR sports experience for a Silicon Valley client, shipped on Android, iOS, Oculus, and WebXR over an 8-year relationship that grew into 5+ additional projects.",
    role: "Grew from Android developer to leading a team of 4 mobile developers, 1 Oculus developer, and QA.",
    scale: "$1M+ over 8 years",
    tags: ["AR/VR", "Mobile", "Long-term Client Relationship"],
    link: "https://www.zeality.co/",
  },
  {
    name: "ZenScreen",
    period: "2018 - 2020",
    client: "Clover Studio",
    summary:
      "A screen-time management app for families, rewritten from scratch for an existing 10k-user base. The startup was later acquired by Life360, with two team members - including the author - onboarded onto Life360's Android team.",
    role: "Senior architect and support; managed the project and onboarded new Android engineers.",
    scale: "$300k, full lifecycle to acquisition",
    tags: ["Mobile", "Startup to Acquisition", "Android Architecture"],
    link: "https://www.zenscreen.ai/",
  },
];
