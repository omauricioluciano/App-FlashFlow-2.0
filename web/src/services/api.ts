import type { Flashcard, FlashcardPayload } from "../types";

const API_URL = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/$/, "");

async function apiFetch(path: string, options?: RequestInit) {
  try {
    return await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new Error(
      `Nao foi possivel conectar a API em ${API_URL}. Verifique se o servidor esta rodando com npm run dev:server.`
    );
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = "Nao foi possivel concluir a requisicao.";

    try {
      const data = (await response.json()) as { message?: string; issues?: string[] };
      if (data.issues?.length) {
        message = data.issues.join(" ");
      } else if (data.message) {
        message = data.message;
      }
    } catch {
      // Keep fallback message.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function readStoredUser() {
  const stored = localStorage.getItem("flashflow:user");
  if (!stored) return null;
  try {
    return JSON.parse(stored) as { name: string; email: string };
  } catch {
    return null;
  }
}

export async function fetchCategories() {
  const response = await apiFetch("/categories");
  const data = await parseResponse<{ categories: string[] }>(response);
  return data.categories;
}

export async function fetchFlashcards(category?: string) {
  const user = readStoredUser();
  const params = new URLSearchParams();
  if (category && category !== "Tudo") params.set("category", category);
  if (user?.email) params.set("owner", user.email);
  const query = params.toString() ? `?${params.toString()}` : "";
  const response = await apiFetch(`/flashcards${query}`);
  const data = await parseResponse<{ flashcards: Flashcard[] }>(response);
  return data.flashcards;
}

export async function createFlashcard(payload: FlashcardPayload) {
  const user = readStoredUser();
  const payloadWithOwner = { ...payload, owner: user?.email };

  const response = await apiFetch("/flashcards", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payloadWithOwner)
  });

  const data = await parseResponse<{ flashcard: Flashcard }>(response);
  return data.flashcard;
}

export async function updateFlashcard(id: string, payload: FlashcardPayload) {
  const user = readStoredUser();
  const payloadWithOwner = { ...payload, owner: user?.email };

  const response = await apiFetch(`/flashcards/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payloadWithOwner)
  });

  const data = await parseResponse<{ flashcard: Flashcard }>(response);
  return data.flashcard;
}

export async function deleteFlashcard(id: string) {
  const response = await apiFetch(`/flashcards/${id}`, {
    method: "DELETE"
  });

  await parseResponse<void>(response);
}
