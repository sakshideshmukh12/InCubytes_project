import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { getApiErrorMessage } from "../services/api";
import {
  addEventSeats,
  deleteEvent,
  listEvents,
} from "../services/events.api";
import type { Event } from "../types";

export function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [searchText, setSearchText] = useState("");
  const [seatCount, setSeatCount] = useState("");
  const [seatCandidateId, setSeatCandidateId] = useState("");
  const [deleteCandidateId, setDeleteCandidateId] = useState("");
  const [busyEventId, setBusyEventId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    listEvents()
      .then((result) => {
        if (active) setEvents(result);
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

  const filteredEvents = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return events;
    return events.filter((event) =>
      [event.name, event.code, event.venue, event.category]
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [events, searchText]);
  const totalSeats = events.reduce((total, event) => total + event.availableSeats, 0);
  const categoryCount = new Set(events.map((event) => event.category)).size;
  const seatCandidate = events.find((event) => event.id === seatCandidateId);
  const deleteCandidate = events.find((event) => event.id === deleteCandidateId);

  async function handleAddSeats(eventId: string) {
    const seats = Number(seatCount);
    if (!Number.isInteger(seats) || seats < 1) {
      setError("Enter a positive whole number of seats");
      return;
    }
    setError("");
    setNotice("");
    setBusyEventId(eventId);
    try {
      const updated = await addEventSeats(eventId, seats);
      setEvents((current) => current.map((event) => event.id === eventId ? updated : event));
      setSeatCount("");
      setSeatCandidateId("");
      setNotice("Seats added successfully");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setBusyEventId("");
    }
  }

  async function handleDelete(eventId: string) {
    setError("");
    setNotice("");
    setBusyEventId(eventId);
    try {
      await deleteEvent(eventId);
      setEvents((current) => current.filter((event) => event.id !== eventId));
      setDeleteCandidateId("");
      setNotice("Event deleted");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setBusyEventId("");
    }
  }

  function submitAddSeats(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (seatCandidateId) void handleAddSeats(seatCandidateId);
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow text-teal-700">Admin workspace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-950">Event management</h1>
          <p className="mt-2 text-slate-500">Keep the calendar fresh and the seats ready.</p>
        </div>
        <Link className="button-primary" to="/admin/events/new">Create event</Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Upcoming events", value: events.length },
          { label: "Available seats", value: totalSeats },
          { label: "Categories", value: categoryCount },
        ].map((stat) => (
          <article className="card p-5" key={stat.label}>
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-black tracking-tight text-ink-950">{stat.value}</p>
          </article>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-ink-950">Events</h2>
          <p className="mt-1 text-sm text-slate-500">Search by name, code, venue, or category.</p>
        </div>
        <label className="w-full sm:max-w-sm">
          <span className="form-label">Search events</span>
          <input
            className="form-input"
            onChange={(change) => setSearchText(change.target.value)}
            placeholder="Try “Music” or an event code"
            type="search"
            value={searchText}
          />
        </label>
      </div>

      {error && <p className="alert-error mt-6" role="alert">{error}</p>}
      {notice && <p className="alert-success mt-6" role="status">{notice}</p>}
      {isLoading ? (
        <div aria-label="Loading events" className="mt-8 space-y-4" role="status">
          {[0, 1, 2].map((item) => (
            <div aria-hidden="true" className="card h-24 animate-pulse bg-slate-200" key={item} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state mt-8">
          <h2 className="text-lg font-bold text-ink-950">No upcoming events</h2>
          <p className="mt-2 text-sm text-slate-500">Create your first event to start filling the calendar.</p>
          <Link className="button-primary mt-5" to="/admin/events/new">Create event</Link>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="empty-state mt-8">
          <h2 className="text-lg font-bold text-ink-950">No matching events</h2>
          <p className="mt-2 text-sm text-slate-500">Try another search term.</p>
        </div>
      ) : (
        <>
          <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
            <table aria-label="Event management table" className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold" scope="col">Event</th>
                  <th className="px-5 py-4 font-semibold" scope="col">Date and venue</th>
                  <th className="px-5 py-4 font-semibold" scope="col">Seats / price</th>
                  <th className="px-5 py-4 font-semibold" scope="col">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEvents.map((event) => (
                  <tr key={event.id}>
                    <td className="px-5 py-4">
                      <p className="font-bold text-ink-950">{event.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{event.code} · {event.category}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <p>{event.venue}</p>
                      <p className="mt-1 text-xs">{new Date(event.startsAt).toLocaleString()}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      <p>{event.availableSeats} available</p>
                      <p className="mt-1 text-xs">${Number(event.ticketPrice).toFixed(2)} / ticket</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Link className="button-secondary" to={`/admin/events/${event.id}/edit`}>Edit</Link>
                        <button className="button-secondary" onClick={() => setSeatCandidateId(event.id)} type="button">Add seats</button>
                        <button className="button-danger" onClick={() => setDeleteCandidateId(event.id)} type="button">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 space-y-4 md:hidden">
            {filteredEvents.map((event) => (
              <article className="card p-5" key={event.id}>
                <p className="eyebrow text-teal-700">{event.code} · {event.category}</p>
                <h3 className="mt-2 text-lg font-bold text-ink-950">{event.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{event.venue} · {new Date(event.startsAt).toLocaleString()}</p>
                <p className="mt-3 text-sm font-medium text-slate-700">
                  {event.availableSeats} seats · ${Number(event.ticketPrice).toFixed(2)}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <Link className="button-secondary" to={`/admin/events/${event.id}/edit`}>Edit</Link>
                  <button className="button-secondary" onClick={() => setSeatCandidateId(event.id)} type="button">Add seats</button>
                  <button className="button-danger" onClick={() => setDeleteCandidateId(event.id)} type="button">Delete</button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {deleteCandidate && (
        <ConfirmDialog
          cancelLabel="Keep event"
          confirmLabel="Confirm delete"
          danger
          error={error}
          isConfirming={busyEventId === deleteCandidate.id}
          message={`Delete “${deleteCandidate.name}”? This can’t be undone.`}
          onCancel={() => setDeleteCandidateId("")}
          onConfirm={() => void handleDelete(deleteCandidate.id)}
          title="Delete this event?"
        />
      )}
      {seatCandidate && (
        <div className="dialog-backdrop">
          <section aria-labelledby="add-seats-title" aria-modal="true" className="dialog-card" role="dialog">
            <p className="eyebrow text-violet-700">Inventory</p>
            <h2 className="mt-2 text-xl font-bold text-ink-950" id="add-seats-title">Add seats</h2>
            <p className="mt-2 text-sm text-slate-600">
              Increase availability for <strong>{seatCandidate.name}</strong>.
            </p>
            {error && <p className="alert-error mt-4" role="alert">{error}</p>}
            <form className="mt-5" onSubmit={submitAddSeats}>
              <label className="form-label" htmlFor="additional-seats">Number of seats</label>
              <input
                autoFocus
                className="form-input"
                id="additional-seats"
                min="1"
                onChange={(change) => setSeatCount(change.target.value)}
                step="1"
                type="number"
                value={seatCount}
              />
              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  className="button-secondary"
                  disabled={busyEventId === seatCandidate.id}
                  onClick={() => {
                    setSeatCandidateId("");
                    setSeatCount("");
                  }}
                  type="button"
                >
                  Cancel
                </button>
                <button className="button-primary" disabled={busyEventId === seatCandidate.id} type="submit">
                  {busyEventId === seatCandidate.id ? "Adding..." : "Add seats"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
