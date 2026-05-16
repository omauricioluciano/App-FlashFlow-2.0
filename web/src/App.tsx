import { useEffect, useState } from "react";
import { AuthPage } from "./components/AuthPage";
import { CategoryFilter } from "./components/CategoryFilter";
import { DeleteModal } from "./components/DeleteModal";
import { EmptyState } from "./components/EmptyState";
import { FlashcardGrid } from "./components/FlashcardGrid";
import { FlashcardModal } from "./components/FlashcardModal";
import { ProfilePage } from "./components/ProfilePage";
import { StudyMode } from "./components/StudyMode";
import brandIcon from "./assets/raio_branco.png";
import {
  createFlashcard,
  deleteFlashcard,
  fetchCategories,
  fetchFlashcards,
  updateFlashcard
} from "./services/api";
import type { Flashcard, FlashcardPayload, UserProfile } from "./types";

const ALL_CATEGORIES = "Tudo";
const AUTH_STORAGE_KEY = "flashflow:user";
const USERS_STORAGE_KEY = "flashflow:users";
const DIFFICULT_STORAGE_KEY = "flashflow:difficult";

type AppView = "dashboard" | "profile" | "study";

function readStoredUser() {
  const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser) as UserProfile;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

function readUsers() {
  const raw = localStorage.getItem(USERS_STORAGE_KEY);
  if (!raw) return {} as Record<string, { name: string; email: string; password: string }>;
  try {
    return JSON.parse(raw) as Record<string, { name: string; email: string; password: string }>;
  } catch {
    localStorage.removeItem(USERS_STORAGE_KEY);
    return {} as Record<string, { name: string; email: string; password: string }>;
  }
}

function saveUsers(users: Record<string, { name: string; email: string; password: string }>) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function readDifficultIds() {
  const storedIds = localStorage.getItem(DIFFICULT_STORAGE_KEY);

  if (!storedIds) {
    return [];
  }

  try {
    return JSON.parse(storedIds) as string[];
  } catch {
    localStorage.removeItem(DIFFICULT_STORAGE_KEY);
    return [];
  }
}

function getFirstName(name: string) {
  return name.trim().split(/\s+/)[0] || "Usuario";
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => readStoredUser());
  const [activeView, setActiveView] = useState<AppView>("dashboard");
  const [categories, setCategories] = useState<string[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORIES);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [deletingCard, setDeletingCard] = useState<Flashcard | null>(null);
  const [difficultIds, setDifficultIds] = useState<string[]>(() => readDifficultIds());
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [randomOrder, setRandomOrder] = useState(false);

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

  useEffect(() => {
    localStorage.setItem(DIFFICULT_STORAGE_KEY, JSON.stringify(difficultIds));
  }, [difficultIds]);

  function handleLogin(profile: UserProfile, password: string) {
    if (!profile.email || !password) {
      return "Preencha e-mail e senha.";
    }

    const users = readUsers();
    const existing = users[profile.email];

    if (!existing || existing.password !== password) {
      return "E-mail ou senha invalidos.";
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ name: existing.name, email: existing.email }));
    setUser({ name: existing.name, email: existing.email });
    setActiveView("dashboard");
    return null;
  }

  function handleRegister(profile: UserProfile, password: string) {
    if (!profile.name || !profile.email || !password) {
      return "Preencha nome, e-mail e senha.";
    }

    const users = readUsers();
    if (users[profile.email]) {
      return "E-mail ja cadastrado.";
    }

    users[profile.email] = { name: profile.name, email: profile.email, password };
    try {
      saveUsers(users);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
      setUser(profile);
      setActiveView("dashboard");
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Nao foi possivel cadastrar o usuario.";
    }
  }

  function handleLogout() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    setActiveView("dashboard");
  }

  function handleChangePassword(currentPassword: string, nextPassword: string) {
    const current = readStoredUser();
    if (!current) return "Usuario nao autenticado.";

    const users = readUsers();
    const existing = users[current.email];

    if (!existing || existing.password !== currentPassword) {
      return "Senha atual invalida.";
    }

    if (nextPassword.length < 4) {
      return "A nova senha precisa ter pelo menos 4 caracteres.";
    }

    existing.password = nextPassword;
    users[current.email] = existing;
    saveUsers(users);
    return null;
  }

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

  function handleToggleDifficult(id: string) {
    setDifficultIds((current) =>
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

  if (!user) {
    return <AuthPage onLogin={handleLogin} onRegister={handleRegister} />;
  }

  if (activeView === "profile") {
    return (
      <div className="app-shell">
        <ProfilePage
          user={user}
          onBack={() => setActiveView("dashboard")}
          onLogout={handleLogout}
          onChangePassword={handleChangePassword}
        />
      </div>
    );
  }

  if (activeView === "study") {
    return (
      <div className="app-shell">
        <header className="topbar">
          <button type="button" className="brand brand-button" onClick={() => setActiveView("profile")}> 
            <span className="brand-mark">
              <img src={brandIcon} alt="" />
            </span>
            <span>Flash Flow do {getFirstName(user.name)}</span>
          </button>
          <div className="topbar-actions">
            <button type="button" className="secondary-button topbar-button" onClick={() => setActiveView("study")}> 
              Estudar
            </button>
            <button type="button" className="primary-button topbar-button" onClick={handleOpenCreateModal}>
              Novo Flashcard
            </button>
          </div>
        </header>

        {errorMessage ? <div className="feedback error">{errorMessage}</div> : null}

        <StudyMode
          flashcards={flashcards}
          difficultIds={difficultIds}
          randomOrder={randomOrder}
          onBack={() => setActiveView("dashboard")}
          onToggleDifficult={handleToggleDifficult}
          onToggleRandomOrder={() => setRandomOrder((current) => !current)}
        />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="brand brand-button" onClick={() => setActiveView("profile")}>
          <span className="brand-mark">
            <img src={brandIcon} alt="" />
          </span>
          <span>Flash Flow do {getFirstName(user.name)}</span>
        </button>
        <div className="topbar-actions">
          <button type="button" className="secondary-button topbar-button" onClick={() => setActiveView("study")}>
            Estudar
          </button>
          <button type="button" className="primary-button topbar-button" onClick={handleOpenCreateModal}>
            Novo Flashcard
          </button>
        </div>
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
            difficultIds={difficultIds}
            flippedIds={flippedIds}
            onFlip={handleFlip}
            onToggleDifficult={handleToggleDifficult}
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
