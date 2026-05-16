import type { Flashcard } from "../types";
import { FlashcardItem } from "./FlashcardItem";

interface FlashcardGridProps {
  flashcards: Flashcard[];
  difficultIds: string[];
  flippedIds: string[];
  onFlip: (id: string) => void;
  onToggleDifficult: (id: string) => void;
  onEdit: (flashcard: Flashcard) => void;
  onDelete: (flashcard: Flashcard) => void;
  onCreate: () => void;
}

export function FlashcardGrid({
  flashcards,
  difficultIds,
  flippedIds,
  onFlip,
  onToggleDifficult,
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
          isDifficult={difficultIds.includes(flashcard.id)}
          isFlipped={flippedIds.includes(flashcard.id)}
          onFlip={onFlip}
          onToggleDifficult={onToggleDifficult}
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
