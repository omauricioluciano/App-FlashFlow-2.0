import { z } from "zod";
import { CATEGORIES, categorySet, type Category } from "../constants/categories.js";
import {
  createFlashcard,
  deleteFlashcard,
  listFlashcards,
  updateFlashcard
} from "../repositories/flashcards-repository.js";

const flashcardSchema = z.object({
  question: z.string().trim().min(1, "A pergunta e obrigatoria."),
  answer: z.string().trim().min(1, "A resposta e obrigatoria."),
  category: z.string().trim().min(1, "A categoria e obrigatoria.")
});

const createSchema = flashcardSchema.extend({
  owner: z.string().trim().min(1, "Owner e obrigatorio.")
});

function assertCategory(category: string): Category {
  if (!categorySet.has(category)) {
    throw new Error(`Categoria invalida. Use uma das categorias pre-definidas: ${CATEGORIES.join(", ")}`);
  }

  return category as Category;
}

export function getCategories() {
  return CATEGORIES;
}

export function getFlashcards(category?: string, owner?: string) {
  if (!category) {
    return listFlashcards(undefined, owner);
  }

  const parsedCategory = assertCategory(category);
  return listFlashcards(parsedCategory, owner);
}

export function createFlashcardService(payload: unknown) {
  const parsed = createSchema.parse(payload);

  return createFlashcard({
    question: parsed.question,
    answer: parsed.answer,
    category: assertCategory(parsed.category),
    owner: parsed.owner
  });
}

export function updateFlashcardService(id: string, payload: unknown) {
  const parsed = flashcardSchema.parse(payload);

  return updateFlashcard({
    id,
    question: parsed.question,
    answer: parsed.answer,
    category: assertCategory(parsed.category)
  });
}

export function deleteFlashcardService(id: string) {
  return deleteFlashcard(id);
}

