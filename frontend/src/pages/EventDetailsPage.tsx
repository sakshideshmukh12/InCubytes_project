import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { EventArtwork } from "../components/events/EventArtwork";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../services/api";
import { createBooking } from "../services/bookings.api";
import { getEvent } from "../services/events.api";
import type { Booking, Event } from "../types";
import { hasEventStarted } from "../utils/date";

export function EventDetailsPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const [loadedEvent, setLoadedEvent] = useState<{ id: string; event: Event } | null>(null);
  const [tickets, setTickets] = useState(1);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [requestError, setRequestError] = useState<{ id: string; message: string } | null>(null);
  const event = loadedEvent?.id === id ? loadedEvent.event : null;
  const confirmation = booking?.eventId === id ? booking : null;
  const error = requestError?.id === id ? requestError.message : "";
  const isLoading = !event && !error;

  useEffect(() => {
    let active = true;
    getEvent(id)
      .then((result) => {
        if (active) setLoadedEvent({ id, event: result });
      })
      .catch((requestError: unknown) => {
        if (active) {
          setRequestError({ id, message: getApiErrorMessage(requestError) });
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleBooking() {
    if (!event) return;
    setRequestError(null);
    setIsBooking(true);
    try {
      const result = await createBooking(event.id, tickets);
      setBooking(result);
      setLoadedEvent((current) => current?.id === id
        ? {
            id,
            event: { ...current.event, availableSeats: current.event.availableSeats - tickets },
          }
        : current);
    } catch (requestError) {
      setRequestError({ id, message: getApiErrorMessage(requestError) });
    } finally {
      setIsBooking(false);
    }
  }

  if (isLoading) {
    return (
      <section aria-label="Loading event" className="mx-auto max-w-6xl px-5 py-10 lg:px-8" role="status">
        <div className="h-6 w-32 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="card h-96 animate-pulse bg-slate-200" />
          <div className="card h-80 animate-pulse bg-slate-200" />
        </div>
      </section>
    );
  }
  if (!event) {
    return <p className="page-status alert-error">{error || "Event not found"}</p>;
  }

  const started = hasEventStarted(event.startsAt);
  const canBook = !started && event.availableSeats > 0;
  const invalidTicketCount = !Number.isInteger(tickets);

  return (
    <section className="mx-auto max-w-6xl px-5 py-10 lg:px-8">
      <Link className="button-text" to="/">← Back to events</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
        <article className="card overflow-hidden">
          <EventArtwork category={event.category} className="flex min-h-72 items-end p-6 sm:min-h-96 sm:p-8">
            <div className="text-white">
              <p className="eyebrow text-coral-200">{event.category}</p>
              <h1 className="mt-3 max-w-2xl text-3xl font-black tracking-tight sm:text-5xl">{event.name}</h1>
              <p className="mt-2 text-lg text-slate-200">{event.venue}</p>
            </div>
          </EventArtwork>
          <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
            <div>
              <p className="eyebrow text-teal-700">When</p>
              <p className="mt-1 font-semibold text-ink-950">
                {new Date(event.startsAt).toLocaleString(undefined, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <div>
              <p className="eyebrow text-teal-700">Tickets available</p>
              <p className="mt-1 font-semibold text-ink-950" role="status">
                {event.availableSeats > 0 ? event.availableSeats : "Sold out"}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="eyebrow text-teal-700">Event code</p>
              <p className="mt-1 font-semibold text-ink-950">{event.code}</p>
            </div>
          </div>
        </article>
        <aside className="card h-fit p-6 sm:p-7">
          {confirmation ? (
            <div aria-live="polite" className="text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-teal-50 text-2xl text-teal-700" aria-hidden="true">✓</span>
              <h2 className="mt-4 text-2xl font-bold text-ink-950">You’re going!</h2>
              <p className="mt-2 text-sm text-slate-600">
                Booking confirmed for {confirmation.ticketCount} {confirmation.ticketCount === 1 ? "ticket" : "tickets"}.
              </p>
              <p className="mt-1 font-bold text-ink-950">${Number(confirmation.totalPrice).toFixed(2)} total</p>
              <Link className="button-primary mt-6 inline-flex" to="/bookings">View my bookings</Link>
            </div>
          ) : (
            <>
              <p className="eyebrow text-teal-700">Your night out</p>
              <p className="mt-3 text-3xl font-black text-ink-950">${Number(event.ticketPrice).toFixed(2)}</p>
              <p className="text-sm text-slate-500">per ticket</p>
              <div className="my-6 border-t border-slate-100 pt-5">
                <p className="text-sm font-semibold text-ink-950" role="status">
                  {event.availableSeats > 0 ? `${event.availableSeats} seats left` : "Sold out"}
                </p>
                <label className="form-label mt-4" htmlFor="ticket-quantity">Tickets</label>
                <input
                  className="form-input mt-2"
                  disabled={!canBook}
                  id="ticket-quantity"
                  max={event.availableSeats}
                  min={1}
                  onChange={(change) => setTickets(Number(change.target.value))}
                  step={1}
                  type="number"
                  value={tickets}
                  aria-describedby="ticket-quantity-help"
                />
                <p className="field-hint" id="ticket-quantity-help">
                  Choose a whole number of tickets.
                </p>
              </div>
              <p aria-live="polite" className="flex justify-between border-t border-slate-100 pt-4 text-sm">
                <span>Estimated total</span>
                <strong className="text-ink-950">${(Number(event.ticketPrice) * tickets).toFixed(2)}</strong>
              </p>
              {error && <p className="alert-error mt-4" role="alert">{error}</p>}
              {user ? (
                <button
                  className="button-primary mt-5 w-full"
                  disabled={!canBook || isBooking || invalidTicketCount || tickets < 1 || tickets > event.availableSeats}
                  onClick={() => void handleBooking()}
                  type="button"
                >
                  {started ? "Event has started" : event.availableSeats === 0 ? "Sold out" : isBooking ? "Booking..." : "Book tickets"}
                </button>
              ) : (
                <Link className="button-primary mt-5 w-full" to="/login">Sign in to book</Link>
              )}
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
