import { useEffect, useState, type FormEvent } from "react";
import type { Flashcard, FlashcardPayload } from "../types";
import questionIcon from "../../../img/duvida.png";
import answerIcon from "../../../img/resposta.png";
import selectIcon from "../../../img/select.png";

interface FlashcardModalProps {
  categories: string[];
  editingCard: Flashcard | null;
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: FlashcardPayload) => Promise<void>;
}

const initialFormState: FlashcardPayload = {
  question: "",
  answer: "",
  category: ""
};

export function FlashcardModal({
  categories,
  editingCard,
  isOpen,
  isSubmitting,
  onClose,
  onSubmit
}: FlashcardModalProps) {
  const [formData, setFormData] = useState<FlashcardPayload>(initialFormState);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (editingCard) {
      setFormData({
        question: editingCard.question,
        answer: editingCard.answer,
        category: editingCard.category
      });
      return;
    }

    setFormData({
      ...initialFormState
    });
  }, [editingCard, isOpen]);

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(formData);
  }

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <section
        className="modal-card form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="flashcard-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 id="flashcard-modal-title">
              {editingCard ? "Editar Flashcard" : "Criar Flashcard"}
            </h2>
            <p>Organize seu conhecimento com precisao e clareza.</p>
          </div>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <label className="field-label">
            <span>Categoria</span>
            <span className="field-control select-control">
              <img className="field-icon category-icon" src={selectIcon} alt="" />
              <select
                value={formData.category}
                onChange={(event) => setFormData((current) => ({ ...current, category: event.target.value }))}
                required
              >
                <option value="" disabled>
                  Selecione a categoria do card
                </option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <label className="field-label">
            <span>Pergunta</span>
            <span className="field-control textarea-control">
              <img className="field-icon question-icon" src={questionIcon} alt="" />
              <textarea
                value={formData.question}
                onChange={(event) => setFormData((current) => ({ ...current, question: event.target.value }))}
                placeholder="Ex: O que e uma Closure no JavaScript?"
                rows={4}
                required
              />
            </span>
          </label>

          <label className="field-label">
            <span>Resposta</span>
            <span className="field-control textarea-control answer-control">
              <img className="field-icon answer-icon" src={answerIcon} alt="" />
              <textarea
                value={formData.answer}
                onChange={(event) => setFormData((current) => ({ ...current, answer: event.target.value }))}
                placeholder="Ex: Uma closure e a combinacao de uma funcao com o ambiente lexico..."
                rows={5}
                required
              />
            </span>
          </label>

          <div className="modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {isSubmitting ? "Salvando" : "Salvar"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
