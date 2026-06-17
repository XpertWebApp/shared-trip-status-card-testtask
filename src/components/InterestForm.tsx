import { useState, type FormEvent } from "react";
import { useRegisterInterestMutation } from "../api/tripApi";
import { isValidEmail } from "../lib/format";

interface InterestFormProps {
  tripId: string;
}

/**
 * Owns the interest submit lifecycle: in-flight, success, and
 * failure-with-retry. Double submission is prevented at two levels —
 * the button is disabled while `isLoading`, and the submit handler bails
 * early if a request is already in flight.
 */
export function InterestForm({ tripId }: InterestFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [registerInterest, { isLoading, isSuccess, reset }] =
    useRegisterInterestMutation();

  // Local error string so we can show a clear, retryable message regardless of
  // whether the failure was a client guard or a server response.
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Guard against double submission even if the button somehow stays active.
    if (isLoading) return;

    setError(null);

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      // `.unwrap()` throws on failure so we can branch cleanly here.
      await registerInterest({ tripId, fullName: trimmedName, email: email.trim() }).unwrap();
    } catch {
      setError("We couldn't register your interest. Please try again.");
    }
  }

  if (isSuccess) {
    return (
      <div className="notice notice--success" role="status">
        <p>Thanks — your interest is registered.</p>
        <p className="notice__sub">We'll be in touch about the next steps.</p>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <h3 className="form__title">Register interest</h3>

      <label className="field">
        <span className="field__label">Full name</span>
        <input
          className="field__input"
          type="text"
          name="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          disabled={isLoading}
          autoComplete="name"
          required
        />
      </label>

      <label className="field">
        <span className="field__label">Email</span>
        <input
          className="field__input"
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading}
          autoComplete="email"
          required
        />
      </label>

      {error && (
        <div className="notice notice--error" role="alert">
          <p>{error}</p>
        </div>
      )}

      <button className="button" type="submit" disabled={isLoading}>
        {isLoading ? "Submitting…" : error ? "Try again" : "Register interest"}
      </button>

      {error && (
        <button
          type="button"
          className="button button--ghost"
          onClick={() => {
            // Clear both local and RTK Query error state for a clean retry.
            setError(null);
            reset();
          }}
          disabled={isLoading}
        >
          Reset form
        </button>
      )}
    </form>
  );
}
