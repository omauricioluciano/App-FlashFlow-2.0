import { useEffect, useMemo, useState } from "react";
import type { Flashcard } from "../types";

interface StudyModeProps {
  flashcards: Flashcard[];
  difficultIds: string[];
  randomOrder: boolean;
  onBack: () => void;
  onToggleDifficult: (id: string) => void;
  onToggleRandomOrder: () => void;
}

function shuffleCards(cards: Flashcard[]) {
  return [...cards].sort(() => Math.random() - 0.5);
}

export function StudyMode({
  flashcards,
  difficultIds,
  randomOrder,
  onBack,
  onToggleDifficult,
  onToggleRandomOrder
}: StudyModeProps) {
  const orderedCards = useMemo(() => (randomOrder ? shuffleCards(flashcards) : flashcards), [flashcards, randomOrder]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);

  const currentCard = orderedCards[currentIndex];
  const [score, setScore] = useState({ correct: 0, wrong: 0 });

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setFeedback(null);
    setScore({ correct: 0, wrong: 0 });
  }, [orderedCards]);

  function handleFeedback(value: "correct" | "wrong") {
    setScore((current) => ({
      ...current,
      [value]: current[value] + 1,
    }));

    const nextIndex = Math.min(currentIndex + 1, orderedCards.length - 1);
    goToCard(nextIndex);
  }

  function goToCard(nextIndex: number) {
    setCurrentIndex(nextIndex);
    setIsFlipped(false);
    setFeedback(null);
  }

  if (!currentCard) {
    return (
      <main className="study-mode-page">
        <section className="empty-state-card">
          <h1>Nenhum card para estudar.</h1>
          <button type="button" className="primary-button" onClick={onBack}>
            Voltar
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="study-mode-page">
      <section className="study-toolbar">
        <div>
          <p className="eyebrow">Modo de estudo</p>
          <h1>
            {currentIndex + 1} de {orderedCards.length}
          </h1>
        </div>

        <div className="study-actions">
          <button type="button" className={randomOrder ? "secondary-button active" : "secondary-button"} onClick={onToggleRandomOrder}>
            Aleatorio
          </button>
          <button type="button" className="ghost-button" onClick={onBack}>
            Voltar
          </button>
        </div>
      </section>

      <section className="single-study-card">
        <div className="study-card-row">
          <div className="nav-column">
            <div className="study-score" aria-live="polite">
              <span className="study-score-item correct">✓ {score.correct}</span>
              <span className="study-score-item wrong">✕ {score.wrong}</span>
            </div>

            <button
              type="button"
              className="ghost-button side-button"
              onClick={() => goToCard(Math.max(currentIndex - 1, 0))}
              disabled={currentIndex === 0}
              aria-label="Anterior"
            >
              ←
            </button>
          </div>

          <button
            type="button"
            className={isFlipped ? "flashcard study-card-face flipped" : "flashcard study-card-face"}
            onClick={() => setIsFlipped((current) => !current)}
          >
            <div className="flashcard-face flashcard-front">
              <p>{currentCard.question}</p>
            </div>

            <div className="flashcard-face flashcard-back">
              <p className="back-question">{currentCard.question}</p>
              <p className="back-answer">{currentCard.answer}</p>
            </div>
          </button>

          <button
            type="button"
            className="ghost-button side-button"
            onClick={() => goToCard(Math.min(currentIndex + 1, orderedCards.length - 1))}
            disabled={currentIndex === orderedCards.length - 1}
            aria-label="Próximo"
          >
            →
          </button>
        </div>

        <div className="study-feedback">
          <button
            type="button"
            className="feedback-button wrong"
            onClick={() => handleFeedback("wrong")}
            aria-label="Errei"
          >
            ✕
          </button>
          <button
            type="button"
            className="feedback-button correct"
            onClick={() => handleFeedback("correct")}
            aria-label="Acertei"
          >
            ✓
          </button>
        </div>

        <div className="study-navigation">
          <button type="button" className="secondary-button" onClick={() => onToggleDifficult(currentCard.id)}>
            {difficultIds.includes(currentCard.id) ? "Remover dificil" : "Marcar dificil"}
          </button>
        </div>
      </section>
    </main>
  );
}
