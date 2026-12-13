import { useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

type PasswordFieldProps = {
  id: string;
  label: string;
  autoComplete: string;
  registration: UseFormRegisterReturn;
  error?: string;
  hint?: string;
};

export function PasswordField({
  id,
  label,
  autoComplete,
  registration,
  error,
  hint,
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [
    hint ? hintId : "",
    error ? errorId : "",
  ].filter(Boolean).join(" ");

  return (
    <div>
      <label className="form-label" htmlFor={id}>{label}</label>
      <div className="relative mt-2">
        <input
          {...registration}
          aria-describedby={describedBy || undefined}
          aria-invalid={Boolean(error)}
          autoComplete={autoComplete}
          className="form-input mt-0 pr-16"
          id={id}
          type={isVisible ? "text" : "password"}
        />
        <button
          aria-label={isVisible ? "Hide password" : "Show password"}
          aria-pressed={isVisible}
          className="password-toggle"
          onClick={() => setIsVisible((visible) => !visible)}
          type="button"
        >
          {isVisible ? "Hide" : "Show"}
        </button>
      </div>
      {hint && <p className="field-hint" id={hintId}>{hint}</p>}
      {error && <p className="form-error" id={errorId} role="alert">{error}</p>}
    </div>
  );
}
