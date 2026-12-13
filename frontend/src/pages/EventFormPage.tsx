import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";

import { getApiErrorMessage } from "../services/api";
import { createEvent, getEvent, updateEvent } from "../services/events.api";
import type { EventPayload } from "../services/events.api";
import { formatDateTimeLocal, parseDateTimeLocal } from "../utils/date";

type EventFormValues = EventPayload & { startsAt: string };

export function EventFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(Boolean(id));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [initialStartsAt, setInitialStartsAt] = useState<{
    inputValue: string;
    isoValue: string;
  } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>();

  useEffect(() => {
    if (!id) return;
    let active = true;
    getEvent(id)
      .then((event) => {
        if (!active) return;
        const startsAtInput = formatDateTimeLocal(event.startsAt);
        setInitialStartsAt({
          inputValue: startsAtInput,
          isoValue: event.startsAt,
        });
        reset({
          code: event.code,
          name: event.name,
          venue: event.venue,
          category: event.category,
          startsAt: startsAtInput,
          ticketPrice: Number(event.ticketPrice),
        });
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, reset]);

  async function submit(values: EventFormValues) {
    setIsSaving(true);
    setError("");
    const payload = {
      ...values,
      startsAt:
        id && initialStartsAt?.inputValue === values.startsAt
          ? initialStartsAt.isoValue
          : parseDateTimeLocal(values.startsAt),
      ticketPrice: Number(values.ticketPrice),
    };
    try {
      if (id) {
        const { availableSeats: _availableSeats, ...updatePayload } = payload;
        await updateEvent(id, updatePayload);
      } else {
        await createEvent(payload);
      }
      navigate("/admin/events", { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <p className="page-status" role="status">Loading event...</p>;

  return (
    <section className="mx-auto max-w-3xl px-5 py-12 lg:px-8">
      <div className="auth-card !max-w-none">
        <p className="eyebrow text-teal-700">Admin workspace</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-950">{id ? "Edit event" : "Create an event"}</h1>
        <p className="mb-7 mt-2 text-sm text-slate-500">Make the details clear so guests know what to look forward to.</p>
        <form className="grid gap-5 sm:grid-cols-2" noValidate onSubmit={handleSubmit(submit)}>
          <label className="block">
            <span className="form-label">Event code</span>
            <input
              aria-describedby={errors.code ? "event-code-error" : undefined}
              aria-invalid={Boolean(errors.code)}
              className="form-input"
              id="event-code"
              {...register("code", { required: "Event code is required" })}
            />
            {errors.code && <span className="form-error" id="event-code-error" role="alert">{errors.code.message}</span>}
          </label>
          <label className="block">
            <span className="form-label">Event name</span>
            <input
              aria-describedby={errors.name ? "event-name-error" : undefined}
              aria-invalid={Boolean(errors.name)}
              className="form-input"
              id="event-name"
              {...register("name", {
                required: "Event name is required",
                minLength: { value: 2, message: "Enter an event name with at least 2 characters" },
              })}
            />
            {errors.name && <span className="form-error" id="event-name-error" role="alert">{errors.name.message}</span>}
          </label>
          <label className="block">
            <span className="form-label">Venue</span>
            <input
              aria-describedby={errors.venue ? "event-venue-error" : undefined}
              aria-invalid={Boolean(errors.venue)}
              className="form-input"
              id="event-venue"
              {...register("venue", { required: "Venue is required" })}
            />
            {errors.venue && <span className="form-error" id="event-venue-error" role="alert">{errors.venue.message}</span>}
          </label>
          <label className="block">
            <span className="form-label">Category</span>
            <input
              aria-describedby={errors.category ? "event-category-error" : undefined}
              aria-invalid={Boolean(errors.category)}
              className="form-input"
              id="event-category"
              {...register("category", { required: "Category is required" })}
            />
            {errors.category && <span className="form-error" id="event-category-error" role="alert">{errors.category.message}</span>}
          </label>
          <label className="block">
            <span className="form-label">Date and time</span>
            <input
              aria-describedby={errors.startsAt ? "event-starts-at-error" : undefined}
              aria-invalid={Boolean(errors.startsAt)}
              className="form-input"
              id="event-starts-at"
              type="datetime-local"
              {...register("startsAt", { required: "Start date is required" })}
            />
            {errors.startsAt && <span className="form-error" id="event-starts-at-error" role="alert">{errors.startsAt.message}</span>}
          </label>
          <label className="block">
            <span className="form-label">Ticket price</span>
            <input
              aria-describedby={errors.ticketPrice ? "event-ticket-price-error" : undefined}
              aria-invalid={Boolean(errors.ticketPrice)}
              className="form-input"
              id="event-ticket-price"
              min="0.01"
              step="0.01"
              type="number"
              {...register("ticketPrice", {
                required: "Ticket price is required",
                valueAsNumber: true,
                min: { value: 0.01, message: "Enter a positive ticket price" },
              })}
            />
            {errors.ticketPrice && <span className="form-error" id="event-ticket-price-error" role="alert">{errors.ticketPrice.message}</span>}
          </label>
          {!id && (
            <label className="block">
              <span className="form-label">Available seats</span>
              <input
                aria-describedby={errors.availableSeats ? "event-seats-error" : undefined}
                aria-invalid={Boolean(errors.availableSeats)}
                className="form-input"
                id="event-available-seats"
                min="1"
                step="1"
                type="number"
                {...register("availableSeats", {
                  required: "Seat count is required",
                  valueAsNumber: true,
                  min: { value: 1, message: "Enter at least one seat" },
                })}
              />
              {errors.availableSeats && <span className="form-error" id="event-seats-error" role="alert">{errors.availableSeats.message}</span>}
            </label>
          )}
          {error && <p className="alert-error sm:col-span-2" role="alert">{error}</p>}
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button className="button-primary" disabled={isSaving} type="submit">{isSaving ? "Saving..." : id ? "Save changes" : "Create event"}</button>
            <button className="button-secondary" onClick={() => navigate("/admin/events")} type="button">Cancel</button>
          </div>
        </form>
      </div>
    </section>
  );
}
