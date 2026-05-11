import emptyIcon from "../../../img/reio_cinza.png";

interface EmptyStateProps {
  selectedCategory: string;
}

export function EmptyState({ selectedCategory }: EmptyStateProps) {
  return (
    <section className="empty-state-card">
      <span className="empty-state-icon">
        <img src={emptyIcon} alt="" />
      </span>
      <p>
        {selectedCategory === "Tudo"
          ? "Voce ainda nao possui flashcards.\nQue tal criar um para comecar?"
          : `Ainda nao existem cards na categoria ${selectedCategory}.`}
      </p>
    </section>
  );
}
