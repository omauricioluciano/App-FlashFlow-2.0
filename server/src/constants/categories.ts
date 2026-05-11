export const CATEGORIES = [
  "JavaScript",
  "React",
  "Tailwind CSS",
  "Node.js"
] as const;

export type Category = (typeof CATEGORIES)[number];

export const categorySet = new Set<string>(CATEGORIES);
