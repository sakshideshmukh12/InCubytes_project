import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { LoginForm, type LoginCredentials } from "../components/auth/LoginForm";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../services/api";

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(credentials: LoginCredentials) {
    setError("");
    setIsSubmitting(true);
    try {
      await signIn(credentials);
      const state = location.state as { from?: { pathname?: string } } | null;
      navigate(state?.from?.pathname ?? "/", { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <p className="eyebrow text-teal-700">Welcome back</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-950">Sign in to Gather</h1>
        <p className="mb-7 mt-2 text-sm text-slate-500">Your next great night is one step away.</p>
        <LoginForm
          error={error}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
        />
        <p className="mt-6 text-center text-sm text-slate-600">
          New to Gather? <Link className="font-semibold text-teal-700 hover:underline" to="/register">Create an account</Link>
        </p>
      </div>
    </section>
  );
}
