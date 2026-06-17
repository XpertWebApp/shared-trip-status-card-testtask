# Shared Trip Status Card

A single React component that reads a trip's state from an API and lets a visitor register interest. Built for the front-end trial task.

## Run

```bash
npm install && npm run dev
```

Then open the printed local URL.

> `npm install` runs MSW's postinstall which keeps `public/mockServiceWorker.js` in sync. If the worker file is ever missing, regenerate it with `npx msw init public/ --save`.

## Stack & choices

- **React + Vite + TypeScript** — fast dev loop, typed contract.
- **Redux Toolkit + RTK Query** (`src/api/tripApi.ts`) — the entire API layer. The component never touches `fetch`, URLs, or JSON; it only consumes generated hooks (`useGetTripQuery`, `useRegisterInterestMutation`). This keeps the API layer cleanly separated from rendering.
- **MSW** (`src/mocks/`) — mocks the two endpoints by intercepting real network requests. RTK Query talks to real `/api/...` URLs exactly as it would in production; only the network boundary is faked. That's the most honest way to "wire against a contract you don't control."

## How the states map

| State | Trigger |
| --- | --- |
| Loading | Initial `GET /api/trip/:id` on mount |
| Loaded (forming / filling) | Trip data with interest form |
| Full | `status: "full"` → form replaced by a short "this trip is full" message |
| Error | Failed fetch → clear message + Retry |

A real visitor opens one shared trip, so the card itself shows a single trip. For review, a small **demo control** below the card (clearly fenced off — it is not part of the product) switches between states. It also syncs the URL, so every state stays a shareable link:

| State | URL |
| --- | --- |
| Filling (brief fixture, `trip_8821`) | `/` |
| Forming | `/?trip=trip_forming` |
| Full | `/?trip=trip_full` |
| Simulated fetch failure (any id starting with `error`) | `/?trip=error_trip` |

## Submit lifecycle & failure handling

`POST /api/interest` is exercised from the form (`src/components/InterestForm.tsx`):

- **In-flight** — button shows "Submitting…" and is disabled.
- **Double-submission prevention** — button disabled while `isLoading`, and the submit handler returns early if a request is already in flight.
- **Success** — form is replaced by a confirmation.
- **Failure-with-retry** — error surfaces clearly; the button becomes "Try again" so the user can resubmit. A successful submit also invalidates the trip so its spaces refetch.

**To drive the failure path on demand:** on any trip with a form (e.g. `/`), submit with an email containing `fail` (e.g. `fail@test.com`). The mock returns a 500 for those, deterministically, so the retry path is easy to demo.

## Spec rules followed

- **No pricing** is displayed anywhere — per the brief. (Worth flagging: for a "register interest" public view this is reasonable; price is part of the qualified-lead conversation, not the public card. I'd confirm that's the intent.)
- **Members are labels only** — rendered verbatim from the API. No personal names are shown or invented.
- The word **"spaces"** is used, never "seats".
- Status is shown in **plain sentence case** ("Filling"), never the raw enum token.

## Tests

End-to-end tests (Playwright) cover all four states and the full submit lifecycle, run against the real app + MSW on both desktop and mobile viewports:

```bash
npm run test:e2e
```

## With more time

- Component / integration tests (RTK Query + MSW make this straightforward).
- Optimistic update of `spacesTaken` on submit instead of a refetch.
- Form-field-level validation messages and accessible focus management on error.
