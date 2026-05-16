import type { Category } from "../constants/categories.js";

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  category: Category;
  owner?: string | null;
  created_at: string;
}

