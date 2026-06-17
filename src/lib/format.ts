import type { TripStatus } from "../types";

/**
 * Human-readable status label in plain sentence case.
 * The API ships lowercase enum values; the UI never shows the raw token.
 */
export function statusLabel(status: TripStatus): string {
  switch (status) {
    case "forming":
      return "Forming";
    case "filling":
      return "Filling";
    case "full":
      return "Full";
    default:
      // Exhaustiveness guard: a new status from the backend won't silently
      // render a raw token — it falls back to a readable capitalisation.
      return capitalise(status);
  }
}

/** "4 of 6 spaces taken" — uses the word "spaces", never "seats". */
export function spacesLabel(spacesTaken: number, spacesTotal: number): string {
  return `${spacesTaken} of ${spacesTotal} spaces taken`;
}

/** "2026-08-14" -> "14 August 2026". Falls back to the raw value if unparseable. */
export function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function capitalise(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Lightweight email sanity check for client-side guarding before submit. */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
