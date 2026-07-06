import { FormEvent, useEffect, useRef, useState } from "react";
import { ApiError, registerUser } from "../api/client";
import { Message } from "../components/Message";
import { navigate } from "../routing";

export function RegisterPage() {
  const redirectTimer = useRef<number | null>(null);
  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) window.clearTimeout(redirectTimer.current);
    };
  }, []);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const hasEmptyField = Object.values(form).some((value) => !value.trim());
    if (hasEmptyField) {
      setError("Completa todos los campos.");
      return;
    }

    setIsSubmitting(true);
    try {
      await registerUser({
        email: form.email.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        password: form.password,
      });
      setSuccess("Registro creado. Redirigiendo al login...");
      redirectTimer.current = window.setTimeout(() => navigate("/login"), 1100);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo completar el registro.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-panel panel" aria-labelledby="register-title">
      <p className="eyebrow">Cuenta nueva</p>
      <h1 id="register-title">Registro</h1>

      {success ? <Message type="success">{success}</Message> : null}
      {error ? <Message type="error">{error}</Message> : null}

      <form className="form-stack" onSubmit={submit}>
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="usuario@utec.edu.pe"
          />
        </label>

        <div className="field-row">
          <label>
            Nombre
            <input
              value={form.firstName}
              onChange={(event) => updateField("firstName", event.target.value)}
              placeholder="Ana"
            />
          </label>
          <label>
            Apellido
            <input
              value={form.lastName}
              onChange={(event) => updateField("lastName", event.target.value)}
              placeholder="Garcia"
            />
          </label>
        </div>

        <label>
          Contrasena
          <input
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={(event) => updateField("password", event.target.value)}
            placeholder="Password1"
          />
        </label>

        <button className="button button-primary button-block" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creando..." : "Crear cuenta"}
        </button>
      </form>

      <div className="inline-actions">
        <span>Ya registrado</span>
        <button className="text-button" type="button" onClick={() => navigate("/login")}>
          Ir al login
        </button>
      </div>
    </section>
  );
}
