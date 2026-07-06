import { FormEvent, useState } from "react";
import { ApiError, loginUser } from "../api/client";
import { Message } from "../components/Message";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../routing";

interface LoginPageProps {
  notice?: string;
}

export function LoginPage({ notice }: LoginPageProps) {
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Completa email y contrasena.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { token } = await loginUser({ email: email.trim(), password });
      await auth.login(token);
      navigate("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo iniciar sesion.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-panel panel" aria-labelledby="login-title">
      <p className="eyebrow">Acceso</p>
      <h1 id="login-title">Login</h1>

      {notice ? <Message type="info">{notice}</Message> : null}
      {error ? <Message type="error">{error}</Message> : null}

      <form className="form-stack" onSubmit={submit}>
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ana.garcia@utec.edu.pe"
          />
        </label>

        <label>
          Contrasena
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password1"
          />
        </label>

        <button className="button button-primary button-block" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Ingresando..." : "Ingresar"}
        </button>
      </form>

      <div className="inline-actions">
        <span>Sin cuenta</span>
        <button className="text-button" type="button" onClick={() => navigate("/register")}>
          Crear registro
        </button>
      </div>
    </section>
  );
}
