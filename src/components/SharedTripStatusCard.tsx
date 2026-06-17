import { useGetTripQuery } from "../api/tripApi";
import { formatDate, spacesLabel, statusLabel } from "../lib/format";
import { InterestForm } from "./InterestForm";

interface SharedTripStatusCardProps {
  tripId: string;
}

/**
 * Reads a trip's current state from GET /api/trip/:id and renders one of four
 * states: loading, error, full, and loaded (forming/filling). Pricing is
 * deliberately never displayed — see README note.
 */
export function SharedTripStatusCard({ tripId }: SharedTripStatusCardProps) {
  const { data: trip, isLoading, isError, refetch, isFetching } =
    useGetTripQuery(tripId);

  // 1. Loading — initial fetch on mount.
  if (isLoading) {
    return (
      <section className="card" aria-busy="true">
        <div className="card__loading">
          <span className="spinner" aria-hidden="true" />
          <p>Loading trip…</p>
        </div>
      </section>
    );
  }

  // 2. Error — failed fetch, surfaced clearly with a retry.
  if (isError || !trip) {
    return (
      <section className="card">
        <div className="notice notice--error" role="alert">
          <p>We couldn't load this trip.</p>
          <button
            className="button"
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            {isFetching ? "Retrying…" : "Retry"}
          </button>
        </div>
      </section>
    );
  }

  // 3 & 4. Loaded — render trip data; form vs. full-message depends on status.
  const isFull = trip.status === "full";

  return (
    <section className="card">
      <header className="card__header">
        <h2 className="card__route">{trip.route}</h2>
        <span className={`badge badge--${trip.status}`}>
          {statusLabel(trip.status)}
        </span>
      </header>

      <dl className="card__meta">
        <div className="card__meta-row">
          <dt>Date</dt>
          <dd>{formatDate(trip.date)}</dd>
        </div>
        <div className="card__meta-row">
          <dt>Spaces</dt>
          <dd>{spacesLabel(trip.spacesTaken, trip.spacesTotal)}</dd>
        </div>
      </dl>

      <div className="card__members">
        <h3 className="card__members-title">Members</h3>
        <ul className="member-list">
          {trip.members.map((member, index) => (
            // Labels only — no personal names are displayed or invented.
            <li key={`${member.label}-${index}`} className="member-list__item">
              {member.label}
            </li>
          ))}
        </ul>
      </div>

      {isFull ? (
        <div className="notice notice--full" role="status">
          <p>This trip is full.</p>
        </div>
      ) : (
        <InterestForm tripId={trip.id} />
      )}
    </section>
  );
}
