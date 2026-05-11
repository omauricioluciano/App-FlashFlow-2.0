import deleteQuestionIcon from "../../../img/question_delete.png";

interface DeleteModalProps {
  isOpen: boolean;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export function DeleteModal({ isOpen, isDeleting, onCancel, onConfirm }: DeleteModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay" role="presentation" onClick={onCancel}>
      <section
        className="modal-card delete-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="delete-icon" aria-hidden="true">
          <img src={deleteQuestionIcon} alt="" />
        </div>

        <h2 id="delete-modal-title">Tem certeza que deseja excluir este card?</h2>
        <p>Esta acao nao pode ser desfeita e o card sera removido permanentemente da sua biblioteca.</p>

        <div className="modal-actions">
          <button type="button" className="ghost-button" onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="danger-button" onClick={() => void onConfirm()} disabled={isDeleting}>
            {isDeleting ? "Excluindo" : "Excluir"}
          </button>
        </div>
      </section>
    </div>
  );
}
