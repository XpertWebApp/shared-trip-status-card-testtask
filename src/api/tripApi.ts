import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { InterestRequest, InterestResponse, Trip } from "../types";

/**
 * The single API layer for the card. The component never knows about URLs,
 * fetch, headers or JSON parsing — it only consumes the generated hooks.
 * MSW intercepts these real requests in the browser (see src/mocks), so the
 * wiring here is exactly what it would be against the production backend.
 */
export const tripApi = createApi({
  reducerPath: "tripApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Trip"],
  endpoints: (builder) => ({
    getTrip: builder.query<Trip, string>({
      query: (id) => `/trip/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Trip", id }],
    }),

    registerInterest: builder.mutation<InterestResponse, InterestRequest>({
      query: (body) => ({
        url: "/interest",
        method: "POST",
        body,
      }),
      // A successful registration changes the trip's spaces, so invalidate the
      // trip to refetch fresh server state rather than guessing it client-side.
      invalidatesTags: (_result, error, { tripId }) =>
        error ? [] : [{ type: "Trip", id: tripId }],
    }),
  }),
});

export const { useGetTripQuery, useRegisterInterestMutation } = tripApi;
