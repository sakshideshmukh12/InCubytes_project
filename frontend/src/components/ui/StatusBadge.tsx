import type { BookingStatus } from "../../types";

export function StatusBadge({ status }: { status: BookingStatus }) {
  const isConfirmed = status === "CONFIRMED";

  return (
    <span
      aria-label={`Booking status: ${status}`}
      className={isConfirmed ? "status-confirmed" : "status-cancelled"}
      role="status"
    >
      {isConfirmed ? "Confirmed" : "Cancelled"}
    </span>
  );
}
