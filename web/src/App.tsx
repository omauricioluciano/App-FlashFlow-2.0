import { useEffect, useState } from "react";
import { CategoryFilter } from "./components/CategoryFilter";
import { DeleteModal } from "./components/DeleteModal";
import { EmptyState } from "./components/EmptyState";
import { FlashcardGrid } from "./components/FlashcardGrid";
import { FlashcardModal } from "./components/FlashcardModal";
import brandIcon from "../../img/raio_branco.png";
import {
  createFlashcard,
  deleteFlashcard,
  fetchCategories,
  fetchFlashcards,
  updateFlashcard
} from "./services/api";
import type { Flashcard, FlashcardPayload } from "./types";

const ALL_CATEGORIES = "Tudo";

export default function App() {
  const [categories, setCategories] = useState<string[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORIES);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [deletingCard, setDeletingCard] = useState<Flashcard | null>(null);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filterCategories = [ALL_CATEGORIES, ...categories];

  useEffect(() => {
    async function loadInitialData() {
      try {
        setIsLoading(true);
        const [fetchedCategories, fetchedFlashcards] = await Promise.all([
          fetchCategories(),
          fetchFlashcards()
        ]);

        setCategories(fetchedCategories);
        setFlashcards(fetchedFlashcards);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Nao foi possivel carregar os dados.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadInitialData();
  }, []);

  async function reloadFlashcards(category = selectedCategory) {
    const cards = await fetchFlashcards(category);
    setFlashcards(cards);
  }

  async function handleSubmit(payload: FlashcardPayload) {
    try {
      setIsSubmitting(true);
      setErrorMessage("");

      if (editingCard) {
        await updateFlashcard(editingCard.id, payload);
        setEditingCard(null);
      } else {
        await createFlashcard(payload);
      }

      await reloadFlashcards();
      setIsModalOpen(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Nao foi possivel salvar o flashcard.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deletingCard) {
      return;
    }

    try {
      setIsDeleting(true);
      setErrorMessage("");
      await deleteFlashcard(deletingCard.id);
      setFlippedIds((current) => current.filter((item) => item !== deletingCard.id));
      if (editingCard?.id === deletingCard.id) {
        setEditingCard(null);
      }
      await reloadFlashcards();
      setDeletingCard(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Nao foi possivel excluir o flashcard.");
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleCategoryChange(category: string) {
    try {
      setSelectedCategory(category);
      setFlippedIds([]);
      setErrorMessage("");
      setIsLoading(true);
      const cards = await fetchFlashcards(category);
      setFlashcards(cards);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Nao foi possivel filtrar os flashcards.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleFlip(id: string) {
    setFlippedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  function handleOpenCreateModal() {
    setEditingCard(null);
    setIsModalOpen(true);
  }

  function handleOpenEditModal(flashcard: Flashcard) {
    setEditingCard(flashcard);
    setIsModalOpen(true);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <img src={brandIcon} alt="" />
          </span>
          <span>Flash Flow</span>
        </div>
        <button type="button" className="primary-button topbar-button" onClick={handleOpenCreateModal}>
          Novo Flashcard
        </button>
      </header>

      {errorMessage ? <div className="feedback error">{errorMessage}</div> : null}

      <main className="page-content">
        <section className="hero-row">
          <div>
            <p className="eyebrow">Painel de aprendizado</p>
            <h1>
              Domine tecnologia com foco
              <br />
              total.
            </h1>
          </div>

          <CategoryFilter
            categories={filterCategories}
            selectedCategory={selectedCategory}
            onChange={handleCategoryChange}
          />
        </section>

        {isLoading ? (
          <section className="empty-state-card">
            <div className="empty-state-icon">...</div>
            <h2>Buscando seus flashcards...</h2>
          </section>
        ) : flashcards.length ? (
          <FlashcardGrid
            flashcards={flashcards}
            flippedIds={flippedIds}
            onFlip={handleFlip}
            onEdit={handleOpenEditModal}
            onDelete={setDeletingCard}
            onCreate={handleOpenCreateModal}
          />
        ) : (
          <div className="empty-state-wrapper">
            <EmptyState selectedCategory={selectedCategory} />
            <button type="button" className="primary-button empty-state-button" onClick={handleOpenCreateModal}>
              Novo Flashcard
            </button>
          </div>
        )}
      </main>

      <FlashcardModal
        categories={categories}
        editingCard={editingCard}
        isOpen={isModalOpen}
        isSubmitting={isSubmitting}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCard(null);
        }}
        onSubmit={handleSubmit}
      />

      <DeleteModal
        isOpen={Boolean(deletingCard)}
        isDeleting={isDeleting}
        onCancel={() => setDeletingCard(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
