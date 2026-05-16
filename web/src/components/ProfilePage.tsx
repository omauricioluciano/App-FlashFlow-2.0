import { useState, type FormEvent } from "react";
import type { UserProfile } from "../types";

interface ProfilePageProps {
  user: UserProfile;
  onBack: () => void;
  onLogout: () => void;
  onChangePassword: (currentPassword: string, nextPassword: string) => string | null;
}

export function ProfilePage({ user, onBack, onLogout, onChangePassword }: ProfilePageProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = onChangePassword(currentPassword, nextPassword);

    setIsSuccess(!error);
    setMessage(error ?? "Senha alterada com sucesso.");

    if (!error) {
      setCurrentPassword("");
      setNextPassword("");
    }
  }

  return (
    <main className="profile-page">
      <section className="profile-header">
        <div>
          <p className="eyebrow">Perfil</p>
          <h1>{user.name}</h1>
          <p>{user.email}</p>
        </div>

        <div className="profile-actions">
          <button type="button" className="ghost-button" onClick={onBack}>
            Voltar
          </button>
          <button type="button" className="danger-button" onClick={onLogout}>
            Sair
          </button>
        </div>
      </section>

      <section className="profile-panel" aria-labelledby="password-title">
        <h2 id="password-title">Alterar senha</h2>

        {message ? <div className={isSuccess ? "feedback success" : "feedback error"}>{message}</div> : null}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field-label">
            Senha atual
            <input
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
            />
          </label>

          <label className="field-label">
            Nova senha
            <input
              type="password"
              minLength={4}
              value={nextPassword}
              onChange={(event) => setNextPassword(event.target.value)}
              required
            />
          </label>

          <button type="submit" className="primary-button auth-submit">
            Salvar senha
          </button>
        </form>
      </section>
    </main>
  );
}
