import type { Flashcard } from "../types";
import flipIcon from "../assets/button_vira.png";
import deleteIcon from "../assets/delete.png";
import editIcon from "../assets/edit.png";

interface FlashcardItemProps {
  flashcard: Flashcard;
  isDifficult: boolean;
  isFlipped: boolean;
  onFlip: (id: string) => void;
  onToggleDifficult: (id: string) => void;
  onEdit: (flashcard: Flashcard) => void;
  onDelete: (flashcard: Flashcard) => void;
}

export function FlashcardItem({
  flashcard,
  isDifficult,
  isFlipped,
  onFlip,
  onToggleDifficult,
  onEdit,
  onDelete
}: FlashcardItemProps) {
  return (
    <article className={isDifficult ? "study-card difficult" : "study-card"}>
      <div className="card-topbar">
        <span className="category-badge">{flashcard.category}</span>
        <div className="card-top-actions">
          <button
            type="button"
            className={isDifficult ? "difficulty-button active" : "difficulty-button"}
            onClick={() => onToggleDifficult(flashcard.id)}
            aria-label={isDifficult ? "Remover dos dificeis" : "Marcar como dificil"}
          >
            !
          </button>
          <button type="button" className="icon-button" onClick={() => onEdit(flashcard)} aria-label="Editar flashcard">
            <img src={editIcon} alt="" />
          </button>
          <button type="button" className="icon-button danger" onClick={() => onDelete(flashcard)} aria-label="Excluir flashcard">
            <img src={deleteIcon} alt="" />
          </button>
        </div>
      </div>

      <button type="button" className={isFlipped ? "flashcard flipped" : "flashcard"} onClick={() => onFlip(flashcard.id)}>
        <div className="flashcard-face flashcard-front">
          <p>{flashcard.question}</p>
        </div>

        <div className="flashcard-face flashcard-back">
          <p className="back-question">{flashcard.question}</p>
          <p className="back-answer">{flashcard.answer}</p>
        </div>
      </button>

      <button type="button" className="flip-chip" onClick={() => onFlip(flashcard.id)} aria-label="Virar card">
        <img src={flipIcon} alt="" />
      </button>
    </article>
  );
}
