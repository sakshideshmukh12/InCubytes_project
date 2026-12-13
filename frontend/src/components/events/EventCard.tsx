import { Link } from "react-router-dom";

import { EventArtwork } from "./EventArtwork";
import type { Event } from "../../types";

export function EventCard({ event }: { event: Event }) {
  const date = new Date(event.startsAt);
  const isSoldOut = event.availableSeats === 0;

  return (
    <article className="card group overflow-hidden hover:-translate-y-1">
      <EventArtwork category={event.category} className="flex min-h-48 items-end p-6">
        <div className="absolute right-5 top-5 flex flex-wrap justify-end gap-2">
          <span className="rounded-full border border-white/30 bg-black/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur">
            {event.category}
          </span>
          {isSoldOut && (
            <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
              Sold out
            </span>
          )}
        </div>
        <div className="text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-coral-200">
            {date.toLocaleDateString(undefined, { month: "short", year: "numeric" })}
          </p>
          <p className="mt-1 text-5xl font-black leading-none">
            {date.toLocaleDateString(undefined, { day: "2-digit" })}
          </p>
        </div>
      </EventArtwork>
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
          {event.venue}
        </p>
        <h2 className="mt-2 min-h-14 text-xl font-bold tracking-tight text-ink-950">
          {event.name}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {date.toLocaleString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
        <p
          className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            isSoldOut ? "bg-rose-50 text-rose-700" : "bg-teal-50 text-teal-800"
          }`}
          role="status"
        >
          {isSoldOut
            ? "Sold out"
            : `${event.availableSeats} ${event.availableSeats === 1 ? "seat" : "seats"} available`}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <p className="font-bold text-ink-950">
            ${Number(event.ticketPrice).toFixed(2)}
            <span className="ml-1 text-xs font-normal text-slate-500">/ ticket</span>
          </p>
          <Link className="button-text rounded-lg focus-visible:outline" to={`/events/${event.id}`}>
            View details <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
