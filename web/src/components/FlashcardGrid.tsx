import type { Flashcard } from "../types";
import { FlashcardItem } from "./FlashcardItem";

interface FlashcardGridProps {
  flashcards: Flashcard[];
  flippedIds: string[];
  onFlip: (id: string) => void;
  onEdit: (flashcard: Flashcard) => void;
  onDelete: (flashcard: Flashcard) => void;
  onCreate: () => void;
}

export function FlashcardGrid({
  flashcards,
  flippedIds,
  onFlip,
  onEdit,
  onDelete,
  onCreate
}: FlashcardGridProps) {
  return (
    <section className="cards-grid">
      {flashcards.map((flashcard) => (
        <FlashcardItem
          key={flashcard.id}
          flashcard={flashcard}
          isFlipped={flippedIds.includes(flashcard.id)}
          onFlip={onFlip}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
      <button type="button" className="create-card-tile" onClick={onCreate}>
        <span className="create-card-icon">+</span>
        <strong>Criar novo card</strong>
        <p>Adicione um novo desafio a sua biblioteca e mantenha o ritmo.</p>
      </button>
    </section>
  );
}
