import { useState, type FormEvent } from "react";
import brandIcon from "../assets/raio_branco.png";
import type { UserProfile } from "../types";

interface AuthPageProps {
  onLogin: (profile: UserProfile, password: string) => string | null;
  onRegister: (profile: UserProfile, password: string) => string | null;
}

export function AuthPage({ onLogin, onRegister }: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  function handleLoginClick() {
    if (mode !== "login") {
      setMode("login");
      setMessage("");
      return;
    }

    const error = onLogin(
      {
        name: formData.name.trim(),
        email: formData.email.trim()
      },
      formData.password
    );

    setMessage(error ?? "");
  }

  function handleRegisterClick() {
    if (mode !== "register") {
      setMode("register");
      setMessage("");
      return;
    }

    if (!formData.name.trim()) {
      setMessage("Preencha o nome para se cadastrar.");
      return;
    }

    const error = onRegister(
      {
        name: formData.name.trim(),
        email: formData.email.trim()
      },
      formData.password
    );

    setMessage(error ?? "");
  }

  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-brand">
          <span className="brand-mark">
            <img src={brandIcon} alt="" />
          </span>
          <span>Flash Flow</span>
        </div>

        <h1 id="auth-title">{mode === 'login' ? 'Acesse sua conta' : 'Crie sua conta'}</h1>

        {message ? <div className="feedback error">{message}</div> : null}

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' ? (
            <label className="field-label">
              Nome
              <input
                type="text"
                value={formData.name}
                onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </label>
          ) : null}

          <label className="field-label">
            E-mail
            <input
              type="email"
              value={formData.email}
              onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
              required
            />
          </label>

          <label className="field-label">
            Senha
            <input
              type="password"
              value={formData.password}
              onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))}
              minLength={4}
              required
            />
          </label>

          <div className="auth-actions">
            <button type="button" className="primary-button" onClick={handleLoginClick}>
              Entrar
            </button>
            <button type="button" className="secondary-button" onClick={handleRegisterClick}>
              Cadastrar
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
