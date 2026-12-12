// Stand-in for src/config/env.js while running tests (Jest cannot read import.meta.env).
// A fake address means no test can ever reach the real internet.
export const JOBS_API_URL = "https://example.test/api/jobs";
