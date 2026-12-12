import { resolveApiUrl, DEFAULT_JOBS_API_URL } from "../../config/resolveApiUrl.js";

describe("resolveApiUrl (environment variable handling)", () => {
  test("keeps the original Arbeitnow address when the variable is not set", () => {
    expect(DEFAULT_JOBS_API_URL).toBe("https://www.arbeitnow.com/api/job-board-api");
    expect(resolveApiUrl(undefined)).toBe(DEFAULT_JOBS_API_URL);
    expect(resolveApiUrl("")).toBe(DEFAULT_JOBS_API_URL);
    expect(resolveApiUrl("   ")).toBe(DEFAULT_JOBS_API_URL);
  });

  test("uses the variable when it is a normal web address", () => {
    expect(resolveApiUrl("https://api.example.com/jobs")).toBe("https://api.example.com/jobs");
    expect(resolveApiUrl("  http://localhost:4000/jobs  ")).toBe("http://localhost:4000/jobs");
  });

  test("ignores values that are not http(s) addresses", () => {
    expect(resolveApiUrl("javascript:alert(1)")).toBe(DEFAULT_JOBS_API_URL);
    expect(resolveApiUrl("not a url")).toBe(DEFAULT_JOBS_API_URL);
  });
});
