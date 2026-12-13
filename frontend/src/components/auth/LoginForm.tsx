import { useForm } from "react-hook-form";

import { PasswordField } from "./PasswordField";

export type LoginCredentials = {
  email: string;
  password: string;
};

type LoginFormProps = {
  onSubmit: (credentials: LoginCredentials) => Promise<void>;
  isSubmitting?: boolean;
  error?: string;
};

export function LoginForm({
  onSubmit,
  isSubmitting = false,
  error,
}: LoginFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>();

  return (
    <form
      className="space-y-5"
      onSubmit={handleSubmit((credentials) => onSubmit(credentials))}
      noValidate
    >
      <div>
        <label className="form-label" htmlFor="login-email">
          Email address
        </label>
        <input
          autoComplete="email"
          className="form-input"
          id="login-email"
          placeholder="you@example.com"
          type="email"
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: "Enter a valid email address",
            },
          })}
        />
        {errors.email && (
          <p className="form-error" role="alert">
            {errors.email.message}
          </p>
        )}
      </div>
      <PasswordField
        autoComplete="current-password"
        error={errors.password?.message}
        id="login-password"
        label="Password"
        registration={register("password", { required: "Password is required" })}
      />
      {error && (
        <p className="alert-error" role="alert">
          {error}
        </p>
      )}
      <button className="button-primary w-full" disabled={isSubmitting}>
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
