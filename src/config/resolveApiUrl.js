/* ---------------------------------------------------------
   Decides which URL the live-jobs API call uses.
   Kept separate from env.js so it is a plain function that
   can be unit-tested (import.meta.env cannot be used in Jest).
--------------------------------------------------------- */

// The original API address. Used whenever no environment variable is set,
// so the app behaves exactly as it did before environment variables existed.
export const DEFAULT_JOBS_API_URL = "https://www.arbeitnow.com/api/job-board-api";

// value = what the environment variable contained (maybe undefined or empty)
export function resolveApiUrl(value) {
  if (typeof value !== "string") return DEFAULT_JOBS_API_URL;
  const trimmed = value.trim();
  // only normal web addresses are accepted; anything else falls back to the default
  return /^https?:\/\//i.test(trimmed) ? trimmed : DEFAULT_JOBS_API_URL;
}
