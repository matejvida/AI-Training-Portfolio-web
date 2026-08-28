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
    "Fourteen years turning ambiguous problems into shipped software - from writing the Android code myself to running a 40-person, three-continent delivery program for NBCUniversal.",
  bio: [
    "I started at Clover Studio a few months after graduating: one developer, one Java web project, and - because there was nobody else - the client on the phone. Being unready for that taught me the habit I still lead with. Listen first. Build second.",
    "I stayed twelve years and grew as the company did, including through a bad stretch where it fell from 25 people to 7. Rebuilding it meant writing Android apps and running projects at the same time, and eventually setting the code conventions, git workflow, and delivery process that made growth repeatable rather than lucky. I finished there at C-level, owning our European portfolio.",
    "Since 2023 I've been a Technical Project Manager at GlobalLogic, where the scale changed but the job didn't: three concurrent workstreams and about 40 engineers for NBCUniversal, an embedded media player for Vizio built with teams in Dallas and Taiwan, AI tooling for WPP. Daily progress tracking, risk and budget, and being the single point where developers and client teams meet.",
    "What I'm looking for next is depth rather than breadth - one product, an established team, and enough time to make it genuinely good.",
  ],
  availability: {
    commitment: "Open to part-time or full-time engagements",
    workStyle: "Remote-first, comfortable across time zones",
    onSite: "Available on-site or hybrid in Zagreb, Croatia",
  },
};

export type Profile = typeof profile;
