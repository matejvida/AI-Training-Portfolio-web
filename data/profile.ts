/**
 * Core profile facts sourced from the CV and LinkedIn export.
 * Edit this file to update the hero section, contact block, and availability badges.
 */
export const profile = {
  name: "Matej Vida",
  title: "Technical Project Manager & Engineering Leader",
  location: "Zagreb, Croatia",
  email: "matejvida0607@gmail.com",
  phone: "+385 98 161 7612",
  linkedin: "https://www.linkedin.com/in/matejvida/",
  yearsExperience: 14,
  tagline:
    "I turn ambiguous problems into shipped software - from hands-on Android architecture to running 40-person, multi-timezone delivery programs for global brands.",
  bio: [
    "I started as a solo developer on a Java web project the week after graduation and was thrown straight into client communication - a trial by fire that taught me to listen before building anything.",
    "Over the next decade I grew alongside a software studio that shrank from 25 people back down to 7 and had to be rebuilt: I took on Android development and project management at the same time, then helped establish the studio's engineering standards, git conventions, and delivery processes as CTO.",
    "Today, as a Technical Project Manager at GlobalLogic, I run complex, multi-team programs for enterprise clients such as NBCUniversal and Vizio - coordinating engineers across continents, tracking risk and budget, and keeping delivery predictable at a scale a small studio never could.",
  ],
  availability: {
    commitment: "Open to part-time or full-time engagements",
    workStyle: "Remote-first, comfortable across time zones",
    onSite: "Available on-site or hybrid in Zagreb, Croatia",
  },
};

export type Profile = typeof profile;
