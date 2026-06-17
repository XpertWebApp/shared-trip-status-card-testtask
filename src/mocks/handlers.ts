import { http, HttpResponse, delay } from "msw";
import type { InterestRequest, Trip } from "../types";

/**
 * Canonical fixture from the brief. Other ids below are variations so every
 * render state can be demonstrated without code changes — see README.
 */
const TRIP_8821: Trip = {
  id: "trip_8821",
  route: "London to Nice",
  date: "2026-08-14",
  status: "filling",
  spacesTotal: 6,
  spacesTaken: 4,
  members: [
    { label: "Founder" },
    { label: "Member 1" },
    { label: "Member 2" },
    { label: "Member 3" },
  ],
};

const TRIPS: Record<string, Trip> = {
  trip_8821: TRIP_8821,
  // Demo: forming state (interest form shown, fewer spaces taken).
  trip_forming: {
    ...TRIP_8821,
    id: "trip_forming",
    route: "Paris to Geneva",
    status: "forming",
    spacesTaken: 1,
    members: [{ label: "Founder" }],
  },
  // Demo: full state (form replaced by the full-trip message).
  trip_full: {
    ...TRIP_8821,
    id: "trip_full",
    route: "Madrid to Lisbon",
    status: "full",
    spacesTaken: 6,
    members: [
      { label: "Founder" },
      { label: "Member 1" },
      { label: "Member 2" },
      { label: "Member 3" },
      { label: "Member 4" },
      { label: "Member 5" },
    ],
  },
};

export const handlers = [
  // GET /api/trip/:id
  http.get("/api/trip/:id", async ({ params }) => {
    await delay(700); // visible loading state

    const id = String(params.id);

    // Demo: any id starting with "error" simulates a failed fetch.
    if (id.startsWith("error")) {
      return HttpResponse.json(
        { ok: false, message: "Unable to load this trip." },
        { status: 500 },
      );
    }

    const trip = TRIPS[id];
    if (!trip) {
      return HttpResponse.json(
        { ok: false, message: "Trip not found." },
        { status: 404 },
      );
    }

    return HttpResponse.json(trip);
  }),

  // POST /api/interest
  http.post("/api/interest", async ({ request }) => {
    await delay(900); // visible in-flight state

    const body = (await request.json()) as Partial<InterestRequest>;

    // Server-side guard so the failure path is reachable even with a valid form.
    if (!body.fullName?.trim() || !body.email?.trim() || !body.tripId) {
      return HttpResponse.json(
        { ok: false, message: "Missing required fields." },
        { status: 400 },
      );
    }

    // Deterministic failure hook: any email containing "fail" returns an error,
    // so the reviewer can drive the failure-with-retry path on demand.
    if (body.email.toLowerCase().includes("fail")) {
      return HttpResponse.json(
        { ok: false, message: "We couldn't register your interest. Please try again." },
        { status: 500 },
      );
    }

    return HttpResponse.json({ ok: true });
  }),
];
