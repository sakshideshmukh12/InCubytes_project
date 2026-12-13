export function formatDateTimeLocal(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  // datetime-local has no zone, so display the instant in the browser's local clock.
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );
  return localDate.toISOString().slice(0, 16);
}

export function parseDateTimeLocal(value: string): string {
  return new Date(value).toISOString();
}

export function hasEventStarted(startsAt: string, now = Date.now()): boolean {
  return new Date(startsAt).getTime() <= now;
}
