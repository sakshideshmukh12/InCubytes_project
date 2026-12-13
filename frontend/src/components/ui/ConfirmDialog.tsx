import { useEffect, useId } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";

type ConfirmDialogProps = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  isConfirming?: boolean;
  danger?: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel = "Keep it",
  isConfirming = false,
  danger = false,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape" && !isConfirming) onCancel();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isConfirming, onCancel]);

  function trapFocus(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key !== "Tab") return;
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>(
      "button:not([disabled])",
    );
    if (buttons.length === 0) return;
    const firstButton = buttons[0];
    const lastButton = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === firstButton) {
      event.preventDefault();
      lastButton?.focus();
    } else if (!event.shiftKey && document.activeElement === lastButton) {
      event.preventDefault();
      firstButton?.focus();
    }
  }

  return (
    <div className="dialog-backdrop">
      <section
        aria-describedby={messageId}
        aria-labelledby={titleId}
        aria-modal="true"
        className="dialog-card"
        onKeyDown={trapFocus}
        role="alertdialog"
      >
        <p className="eyebrow text-violet-700">Please confirm</p>
        <h2 className="mt-2 text-xl font-bold text-ink-950" id={titleId}>{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600" id={messageId}>{message}</p>
        {error && <p className="alert-error mt-4" role="alert">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            className="button-secondary"
            disabled={isConfirming}
            onClick={onCancel}
            type="button"
          >
            {cancelLabel}
          </button>
          <button
            autoFocus
            className={danger ? "button-danger" : "button-primary"}
            disabled={isConfirming}
            onClick={onConfirm}
            type="button"
          >
            {isConfirming ? "Working..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
