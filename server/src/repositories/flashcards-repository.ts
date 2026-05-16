import { randomUUID } from "node:crypto";
import { db } from "../db.js";
import type { Category } from "../constants/categories.js";
import type { Flashcard } from "../types/flashcard.js";

interface CreateFlashcardInput {
  question: string;
  answer: string;
  category: Category;
  owner?: string;
}

interface UpdateFlashcardInput extends CreateFlashcardInput {
  id: string;
}

const selectAllStatement = db.prepare(`
  SELECT id, question, answer, category, owner, created_at
  FROM flashcards
  ORDER BY datetime(created_at) DESC
`);

const selectByCategoryStatement = db.prepare(`
  SELECT id, question, answer, category, owner, created_at
  FROM flashcards
  WHERE category = ?
  ORDER BY datetime(created_at) DESC
`);

const selectAllByOwnerStatement = db.prepare(`
  SELECT id, question, answer, category, owner, created_at
  FROM flashcards
  WHERE owner = ?
  ORDER BY datetime(created_at) DESC
`);

const selectByCategoryAndOwnerStatement = db.prepare(`
  SELECT id, question, answer, category, owner, created_at
  FROM flashcards
  WHERE category = ? AND owner = ?
  ORDER BY datetime(created_at) DESC
`);

const selectByIdStatement = db.prepare(`
  SELECT id, question, answer, category, owner, created_at
  FROM flashcards
  WHERE id = ?
`);

const insertStatement = db.prepare(`
  INSERT INTO flashcards (id, question, answer, category, owner, created_at)
  VALUES (@id, @question, @answer, @category, @owner, @created_at)
`);

const updateStatement = db.prepare(`
  UPDATE flashcards
  SET question = @question,
      answer = @answer,
      category = @category
  WHERE id = @id
`);

const deleteStatement = db.prepare(`
  DELETE FROM flashcards
  WHERE id = ?
`);

export function listFlashcards(category?: Category, owner?: string): Flashcard[] {
  if (owner) {
    if (category) {
      return selectByCategoryAndOwnerStatement.all(category, owner) as Flashcard[];
    }

    return selectAllByOwnerStatement.all(owner) as Flashcard[];
  }

  if (category) {
    return selectByCategoryStatement.all(category) as Flashcard[];
  }

  return selectAllStatement.all() as Flashcard[];
}

export function findFlashcardById(id: string): Flashcard | undefined {
  return selectByIdStatement.get(id) as Flashcard | undefined;
}

export function createFlashcard(input: CreateFlashcardInput): Flashcard {
  const flashcard: Flashcard = {
    id: randomUUID(),
    question: input.question,
    answer: input.answer,
    category: input.category,
    owner: input.owner ?? null,
    created_at: new Date().toISOString()
  };

  insertStatement.run(flashcard);

  return flashcard;
}

export function updateFlashcard(input: UpdateFlashcardInput): Flashcard | undefined {
  const existing = findFlashcardById(input.id);

  if (!existing) {
    return undefined;
  }

  updateStatement.run({
    id: input.id,
    question: input.question,
    answer: input.answer,
    category: input.category
  });

  return {
    ...existing,
    question: input.question,
    answer: input.answer,
    category: input.category
  };
}

export function deleteFlashcard(id: string): boolean {
  const result = deleteStatement.run(id);
  return result.changes > 0;
}

