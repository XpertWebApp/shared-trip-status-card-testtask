import { useState } from "react";
import { SharedTripStatusCard } from "./components/SharedTripStatusCard";

// Trips the mock knows about, exposed only through the demo control below.
const PREVIEW_TRIPS = [
  { id: "trip_8821", label: "Filling (default)" },
  { id: "trip_forming", label: "Forming" },
  { id: "trip_full", label: "Full" },
  { id: "error_trip", label: "Fetch error" },
] as const;

function initialTripId(): string {
  return new URLSearchParams(window.location.search).get("trip") ?? "trip_8821";
}

export default function App() {
  // The card always renders one trip — a real visitor sees just that. The
  // dropdown is reviewer-only scaffolding (clearly fenced off below the card),
  // and it keeps the URL in sync so any state is still a shareable link.
  const [tripId, setTripId] = useState(initialTripId);

  function selectTrip(next: string) {
    setTripId(next);
    const url = next === "trip_8821" ? "/" : `/?trip=${next}`;
    window.history.replaceState(null, "", url);
  }

  return (
    <main className="page">
      {/* key={tripId} remounts the card so its fetch + form state reset cleanly */}
      <SharedTripStatusCard key={tripId} tripId={tripId} />

      <footer className="preview">
        <label className="preview__label" htmlFor="preview-state">
          Preview state
        </label>
        <select
          id="preview-state"
          className="preview__select"
          value={tripId}
          onChange={(e) => selectTrip(e.target.value)}
        >
          {PREVIEW_TRIPS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <span className="preview__note">Demo control — not part of the card</span>
      </footer>
    </main>
  );
}
