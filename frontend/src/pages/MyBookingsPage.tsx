import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { StatusBadge } from "../components/ui/StatusBadge";
import { getApiErrorMessage } from "../services/api";
import { cancelBooking, listMyBookings } from "../services/bookings.api";
import type { Booking } from "../types";
import { hasEventStarted } from "../utils/date";

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyBookingId, setBusyBookingId] = useState("");
  const [pendingCancelId, setPendingCancelId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    listMyBookings()
      .then((result) => {
        if (active) setBookings(result);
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
  }, []);

  async function handleCancel(id: string) {
    setBusyBookingId(id);
    setError("");
    try {
      const cancelled = await cancelBooking(id);
      setBookings((current) =>
        current.map((booking) => booking.id === id ? cancelled : booking),
      );
      setPendingCancelId("");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setBusyBookingId("");
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-12 lg:px-8">
      <p className="eyebrow text-teal-700">Your plans</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-950">My bookings</h1>
      <p className="mt-2 text-slate-500">All your tickets, together in one place.</p>
      {error && <p className="alert-error mt-6" role="alert">{error}</p>}
      {isLoading ? (
        <div aria-label="Loading bookings" className="mt-8 space-y-4" role="status">
          {[0, 1].map((item) => (
            <div aria-hidden="true" className="card h-36 animate-pulse bg-slate-200" key={item} />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state mt-8">
          <h2 className="text-lg font-bold text-ink-950">No bookings yet</h2>
          <p className="mt-2 text-sm text-slate-500">Find something you’ll love.</p>
          <Link className="button-primary mt-5" to="/">Browse events</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {bookings.map((booking) => {
            const eventStarted = hasEventStarted(booking.event.startsAt);
            const canCancel = booking.status === "CONFIRMED" && !eventStarted;
            return (
              <article className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6" key={booking.id}>
                <div className="min-w-0">
                  <p className="eyebrow text-teal-700">{booking.event.category}</p>
                  <h2 className="mt-1 text-xl font-bold text-ink-950">{booking.event.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {booking.event.venue} · {new Date(booking.event.startsAt).toLocaleString()}
                  </p>
                  <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Tickets</dt>
                      <dd className="mt-1 font-semibold text-ink-950">
                        {booking.ticketCount} {booking.ticketCount === 1 ? "ticket" : "tickets"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Total</dt>
                      <dd className="mt-1 font-semibold text-ink-950">${Number(booking.totalPrice).toFixed(2)}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Booked on</dt>
                      <dd className="mt-1 text-slate-700">{new Date(booking.bookingDate).toLocaleString()}</dd>
                    </div>
                  </dl>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end">
                  <StatusBadge status={booking.status} />
                  {canCancel && (
                    <button
                      className="button-secondary"
                      disabled={busyBookingId === booking.id}
                      onClick={() => setPendingCancelId(booking.id)}
                      type="button"
                    >
                      Cancel booking
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
      {pendingCancelId && (
        <ConfirmDialog
          cancelLabel="Keep booking"
          confirmLabel="Cancel booking"
          danger
          error={error}
          isConfirming={busyBookingId === pendingCancelId}
          message="Your tickets will be released and this booking will be marked as cancelled."
          onCancel={() => setPendingCancelId("")}
          onConfirm={() => void handleCancel(pendingCancelId)}
          title="Cancel this booking?"
        />
      )}
    </section>
  );
}
