import { Router, type Response } from "express";
import { ZodError } from "zod";
import {
  createFlashcardService,
  deleteFlashcardService,
  getCategories,
  getFlashcards,
  updateFlashcardService
} from "../services/flashcards-service.js";

export const flashcardsRouter = Router();

flashcardsRouter.get("/categories", (_request, response) => {
  return response.json({ categories: getCategories() });
});

flashcardsRouter.get("/flashcards", (request, response) => {
  try {
    const category = typeof request.query.category === "string" ? request.query.category : undefined;
    const owner = typeof request.query.owner === "string" ? request.query.owner : undefined;
    const flashcards = getFlashcards(category, owner);

    return response.json({ flashcards });
  } catch (error) {
    return handleError(error, response);
  }
});

flashcardsRouter.post("/flashcards", (request, response) => {
  try {
    const flashcard = createFlashcardService(request.body);
    return response.status(201).json({ flashcard });
  } catch (error) {
    return handleError(error, response);
  }
});

flashcardsRouter.put("/flashcards/:id", (request, response) => {
  try {
    const flashcard = updateFlashcardService(request.params.id, request.body);

    if (!flashcard) {
      return response.status(404).json({ message: "Flashcard nao encontrado." });
    }

    return response.json({ flashcard });
  } catch (error) {
    return handleError(error, response);
  }
});

flashcardsRouter.delete("/flashcards/:id", (request, response) => {
  const removed = deleteFlashcardService(request.params.id);

  if (!removed) {
    return response.status(404).json({ message: "Flashcard nao encontrado." });
  }

  return response.status(204).send();
});

function handleError(error: unknown, response: Response) {
  if (error instanceof ZodError) {
    return response.status(400).json({
      message: "Dados invalidos.",
      issues: error.issues.map((issue) => issue.message)
    });
  }

  if (error instanceof Error) {
    return response.status(400).json({ message: error.message });
  }

  return response.status(500).json({ message: "Erro interno do servidor." });
}
