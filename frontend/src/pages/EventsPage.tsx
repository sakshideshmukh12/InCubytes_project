import { useEffect, useState, type FormEvent } from "react";

import { EventCard } from "../components/events/EventCard";
import { getApiErrorMessage } from "../services/api";
import { listEvents, searchEvents, type EventFilters } from "../services/events.api";
import type { Event } from "../types";

const emptyFilters: EventFilters = {
  name: "",
  venue: "",
  category: "",
  from: "",
  to: "",
  minPrice: "",
  maxPrice: "",
};

function getCategories(events: Event[]) {
  return [...new Set(events.map((event) => event.category))].sort((a, b) =>
    a.localeCompare(b),
  );
}

function getDateBoundary(value: string | undefined, isEndOfDay: boolean) {
  if (!value) return "";
  const time = isEndOfDay ? "23:59:59.999" : "00:00:00";
  return new Date(`${value}T${time}`).toISOString();
}

export function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState<EventFilters>(emptyFilters);
  const [sortOrder, setSortOrder] = useState("date");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const sortedEvents = [...events].sort((left, right) => {
    if (sortOrder === "price-low") {
      return Number(left.ticketPrice) - Number(right.ticketPrice);
    }
    if (sortOrder === "price-high") {
      return Number(right.ticketPrice) - Number(left.ticketPrice);
    }
    return new Date(left.startsAt).getTime() - new Date(right.startsAt).getTime();
  });

  async function loadEvents() {
    setIsLoading(true);
    setError("");
    try {
      const result = await listEvents();
      setEvents(result);
      setCategories(getCategories(result));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    listEvents()
      .then((result) => {
        if (active) {
          setEvents(result);
          setCategories(getCategories(result));
        }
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

  async function runSearch(searchFilters: EventFilters) {
    setIsLoading(true);
    setError("");
    try {
      setEvents(await searchEvents({
        ...searchFilters,
        from: getDateBoundary(searchFilters.from, false),
        to: getDateBoundary(searchFilters.to, true),
      }));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }

  async function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runSearch(filters);
  }

  function updateFilter(key: keyof EventFilters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function chooseCategory(category: string) {
    const nextFilters = {
      ...filters,
      category: filters.category === category ? "" : category,
    };
    setFilters(nextFilters);
    void runSearch(nextFilters);
  }

  function resetFilters() {
    setFilters(emptyFilters);
    void loadEvents();
  }

  return (
    <>
      <section className="hero-section">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
          <p className="eyebrow text-coral-200">Live a little louder</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight text-white sm:text-6xl">
            Make room for
            <span className="block text-coral-300">a great story.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            Find concerts, culture, and unforgettable nights happening near you.
          </p>
          <form
            aria-label="Search events"
            className="mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl border border-white/15 bg-white p-2 shadow-2xl shadow-black/20 sm:flex-row"
            onSubmit={submitSearch}
          >
            <label className="sr-only" htmlFor="event-search">Event name</label>
            <input
              className="min-w-0 flex-1 rounded-xl border-0 px-4 py-3 text-sm text-ink-950 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-teal-700/30"
              id="event-search"
              onChange={(event) => updateFilter("name", event.target.value)}
              placeholder="Search events, artists, or experiences"
              value={filters.name}
            />
            <button className="button-primary sm:min-w-32" disabled={isLoading} type="submit">
              Search
            </button>
          </form>
          <a className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-white" href="#events">
            Explore all events <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div aria-hidden="true" className="hero-orb hero-orb-one" />
        <div aria-hidden="true" className="hero-orb hero-orb-two" />
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-12" id="events">
        <div className="mb-6">
          <p className="eyebrow text-teal-700">Find your kind of moment</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink-950">
            Browse by category
          </h2>
          <div aria-label="Filter by category" className="mt-4 flex flex-wrap gap-2" role="group">
            <button
              aria-pressed={!filters.category}
              className={`category-chip ${!filters.category ? "category-chip-active" : ""}`}
              disabled={isLoading}
              onClick={() => chooseCategory("")}
              type="button"
            >
              All events
            </button>
            {categories.map((category) => (
              <button
                aria-pressed={filters.category === category}
                className={`category-chip ${filters.category === category ? "category-chip-active" : ""}`}
                disabled={isLoading}
                key={category}
                onClick={() => chooseCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-teal-700">The good stuff</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink-950">
              Upcoming events
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-sm text-slate-500" aria-live="polite">
              {events.length} {events.length === 1 ? "event" : "events"} to explore
            </p>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <span>Sort by</span>
              <select
                aria-label="Sort events"
                className="form-input mt-0 w-auto min-w-40"
                onChange={(change) => setSortOrder(change.target.value)}
                value={sortOrder}
              >
                <option value="date">Soonest</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
          </div>
        </div>

        <form className="filter-panel mb-8" onSubmit={submitSearch}>
          <label className="filter-field">
            <span>Venue</span>
            <input
              className="form-input"
              onChange={(event) => updateFilter("venue", event.target.value)}
              placeholder="City or venue"
              value={filters.venue}
            />
          </label>
          <label className="filter-field">
            <span>From</span>
            <input
              className="form-input"
              onChange={(event) => updateFilter("from", event.target.value)}
              type="date"
              value={filters.from}
            />
          </label>
          <label className="filter-field">
            <span>To</span>
            <input
              className="form-input"
              onChange={(event) => updateFilter("to", event.target.value)}
              type="date"
              value={filters.to}
            />
          </label>
          <label className="filter-field">
            <span>Min price</span>
            <input
              className="form-input"
              min="0"
              onChange={(event) => updateFilter("minPrice", event.target.value)}
              type="number"
              value={filters.minPrice}
            />
          </label>
          <label className="filter-field">
            <span>Max price</span>
            <input
              className="form-input"
              min="0"
              onChange={(event) => updateFilter("maxPrice", event.target.value)}
              type="number"
              value={filters.maxPrice}
            />
          </label>
          <div className="flex items-end gap-2">
            <button className="button-primary" disabled={isLoading} type="submit">
              Apply filters
            </button>
            <button className="button-secondary" onClick={resetFilters} type="button">
              Reset
            </button>
          </div>
        </form>

        {error && <p className="alert-error mb-6" role="alert">{error}</p>}
        {isLoading ? (
          <div aria-label="Loading events" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status">
            {Array.from({ length: 3 }, (_, index) => (
              <article aria-hidden="true" className="card overflow-hidden" key={index}>
                <div className="h-48 animate-pulse bg-slate-200" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-1/4 animate-pulse rounded bg-slate-200" />
                </div>
              </article>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <span className="text-4xl" aria-hidden="true">✦</span>
            <h3 className="mt-3 text-lg font-bold text-ink-950">Nothing on the calendar yet</h3>
            <p className="mt-1 text-sm text-slate-500">Try another search or check back soon.</p>
            <button className="button-secondary mt-5" onClick={resetFilters} type="button">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sortedEvents.map((event) => <EventCard event={event} key={event.id} />)}
          </div>
        )}
      </section>
    </>
  );
}
