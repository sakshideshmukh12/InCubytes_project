import type { ReactNode } from "react";

type EventArtworkProps = {
  category: string;
  className?: string;
  children: ReactNode;
};

function getCategoryVariant(category: string) {
  const normalizedCategory = category.toLowerCase();
  if (normalizedCategory.includes("music") || normalizedCategory.includes("concert")) {
    return "music";
  }
  if (normalizedCategory.includes("sport")) return "sports";
  if (normalizedCategory.includes("theatre") || normalizedCategory.includes("art")) {
    return "arts";
  }
  if (normalizedCategory.includes("conference")) return "conference";
  return "default";
}

export function EventArtwork({
  category,
  className = "",
  children,
}: EventArtworkProps) {
  return (
    <div className={`event-artwork event-artwork--${getCategoryVariant(category)} ${className}`}>
      <span aria-hidden="true" className="event-artwork__glow" />
      <span aria-hidden="true" className="event-artwork__ring" />
      <div className="relative">{children}</div>
    </div>
  );
}
