/**
 * Seed data for the blog. This is the *source of truth for seeding only* -
 * at runtime the blog page reads posts from the SQLite database (see
 * lib/db.ts), which is populated from this array the first time the app
 * starts with an empty database.
 *
 * To change content after the database exists, either edit the database
 * directly or run `npm run db:reset` to drop it and re-seed from here.
 */
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  body: string;
  coverImage: string;
  coverAlt: string;
  tags: string[];
  publishedAt: string;
  readingMinutes: number;
};

export const blogPostSeed: BlogPost[] = [
  {
    slug: "placeholder-post-one",
    title: "Placeholder Post One",
    description:
      "Replace this with a one- or two-sentence summary of the post - it's what shows up in the list and previews.",
    body: "Replace this with the body of your first post. A few paragraphs work well here: what prompted you to write it, what you learned, and what you'd tell someone facing the same problem.",
    coverImage: "/blog/cover-1.svg",
    coverAlt: "Abstract teal gradient cover image, placeholder for post one",
    tags: ["Delivery", "Placeholder"],
    publishedAt: "2026-08-01",
    readingMinutes: 4,
  },
  {
    slug: "placeholder-post-two",
    title: "Placeholder Post Two",
    description:
      "Replace this with a one- or two-sentence summary of the post - it's what shows up in the list and previews.",
    body: "Replace this with the body of your second post. Keep the placeholder structure (title, description, body, cover image, tags) and the blog page will lay it out for you.",
    coverImage: "/blog/cover-2.svg",
    coverAlt: "Abstract teal gradient cover image, placeholder for post two",
    tags: ["Architecture", "Placeholder"],
    publishedAt: "2026-07-18",
    readingMinutes: 6,
  },
  {
    slug: "placeholder-post-three",
    title: "Placeholder Post Three",
    description:
      "Replace this with a one- or two-sentence summary of the post - it's what shows up in the list and previews.",
    body: "Replace this with the body of your third post. If you want longer posts, this field can hold as much text as you like - the layout handles multiple paragraphs.",
    coverImage: "/blog/cover-3.svg",
    coverAlt: "Abstract blue gradient cover image, placeholder for post three",
    tags: ["Teams", "Placeholder"],
    publishedAt: "2026-06-29",
    readingMinutes: 3,
  },
  {
    slug: "placeholder-post-four",
    title: "Placeholder Post Four",
    description:
      "Replace this with a one- or two-sentence summary of the post - it's what shows up in the list and previews.",
    body: "Replace this with the body of your fourth post. Swap the cover image by dropping a file into public/blog/ and pointing coverImage at it.",
    coverImage: "/blog/cover-4.svg",
    coverAlt: "Abstract green-teal gradient cover image, placeholder for post four",
    tags: ["Process", "Placeholder"],
    publishedAt: "2026-06-05",
    readingMinutes: 5,
  },
  {
    slug: "placeholder-post-five",
    title: "Placeholder Post Five",
    description:
      "Replace this with a one- or two-sentence summary of the post - it's what shows up in the list and previews.",
    body: "Replace this with the body of your fifth post. Posts are ordered by publishedAt (newest first), so update that date when you publish something new.",
    coverImage: "/blog/cover-5.svg",
    coverAlt: "Abstract slate-blue gradient cover image, placeholder for post five",
    tags: ["Lessons", "Placeholder"],
    publishedAt: "2026-05-21",
    readingMinutes: 7,
  },
];
