import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

import { PasswordField } from "../components/auth/PasswordField";
import { getApiErrorMessage } from "../services/api";
import { registerAccount, type RegisterPayload } from "../services/auth.api";

export function RegisterPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterPayload>();

  async function submit(values: RegisterPayload) {
    setError("");
    setIsSubmitting(true);
    try {
      await registerAccount(values);
      navigate("/login", { replace: true, state: { registered: true } });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <p className="eyebrow text-teal-700">Join the good times</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-950">Create your account</h1>
        <p className="mb-7 mt-2 text-sm text-slate-500">A little more live in your life starts here.</p>
        <form className="space-y-5" noValidate onSubmit={handleSubmit(submit)}>
          <div>
            <label className="form-label" htmlFor="register-name">Full name</label>
            <input
              autoComplete="name"
              className="form-input"
              id="register-name"
              {...register("name", {
                required: "Name is required",
                minLength: { value: 2, message: "Name must contain at least 2 characters" },
              })}
            />
            {errors.name && <p className="form-error" role="alert">{errors.name.message}</p>}
          </div>
          <div>
            <label className="form-label" htmlFor="register-email">Email address</label>
            <input
              autoComplete="email"
              className="form-input"
              id="register-email"
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email address" },
              })}
            />
            {errors.email && <p className="form-error" role="alert">{errors.email.message}</p>}
          </div>
          <PasswordField
            autoComplete="new-password"
            error={errors.password?.message}
            hint="Use at least 12 characters. Common passwords are not accepted."
            id="register-password"
            label="Password"
            registration={register("password", {
              required: "Password is required",
              minLength: { value: 12, message: "Use at least 12 characters" },
            })}
          />
          {error && <p className="alert-error" role="alert">{error}</p>}
          <button className="button-primary w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">
          Already registered? <Link className="font-semibold text-teal-700 hover:underline" to="/login">Sign in</Link>
        </p>
      </div>
    </section>
  );
}
