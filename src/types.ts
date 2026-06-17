// Shapes mirror the API contract exactly. We did not design this contract;
// these types are the single source of truth the component renders against.

export type TripStatus = "forming" | "filling" | "full";

export interface TripMember {
  /** Labels only — no personal names exist or should be displayed/invented. */
  label: string;
}

export interface Trip {
  id: string;
  route: string;
  /** ISO date string, e.g. "2026-08-14". */
  date: string;
  status: TripStatus;
  spacesTotal: number;
  spacesTaken: number;
  members: TripMember[];
}

export interface InterestRequest {
  tripId: string;
  fullName: string;
  email: string;
}

export interface InterestResponse {
  ok: true;
}

/** Shape the API returns on a failed POST /api/interest. */
export interface ApiError {
  ok: false;
  message: string;
}
