import { fetchLiveJobs } from "../../services/jobsApi.js";
import { JOBS_API_URL } from "../../config/env.js"; // in tests this is the fake address from src/test/envMock.js
import { makeApiJob, okResponse } from "../../test/fixtures.js";

/* The real internet is never used: global.fetch is replaced by a mock function
   that returns whatever response the test needs. */

beforeEach(() => { global.fetch = jest.fn(); });
afterEach(() => { delete global.fetch; });

describe("fetchLiveJobs - success", () => {
  test("calls the configured URL and converts jobs into the app's shape", async () => {
    fetch.mockResolvedValue(okResponse(2));
    const jobs = await fetchLiveJobs();

    expect(fetch).toHaveBeenCalledWith(JOBS_API_URL, expect.any(Object));
    expect(jobs).toHaveLength(2);
    expect(jobs[0]).toMatchObject({
      id: "live-job-1", title: "Live Job 1", company: "Company 1", location: "Berlin",
      type: "full_time", tags: ["react", "remote"], url: "https://company1.test/jobs/1",
    });
    expect(jobs[0].summary).toBe("Description 1"); // HTML tags removed
    expect(jobs[0].postedOn).not.toBe("");
  });

  test("passes the abort signal to fetch", async () => {
    fetch.mockResolvedValue(okResponse(1));
    const controller = new AbortController();
    await fetchLiveJobs(controller.signal);
    expect(fetch).toHaveBeenCalledWith(JOBS_API_URL, { signal: controller.signal });
  });

  test("removes <script> and <style> content from descriptions", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ data: [makeApiJob(1, { description: "<p>Safe text</p><script>alert(1)</script><style>p{}</style>" })] }),
    });
    const [job] = await fetchLiveJobs();
    expect(job.summary).toBe("Safe text");
  });

  test("shortens long descriptions to 180 characters plus an ellipsis", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => ({ data: [makeApiJob(1, { description: "x".repeat(300) })] }) });
    const [job] = await fetchLiveJobs();
    expect(job.summary).toHaveLength(181);
    expect(job.summary.endsWith("…")).toBe(true);
  });

  test("uses safe defaults for missing fields", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => ({ data: [{ slug: "bare" }] }) });
    const [job] = await fetchLiveJobs();
    expect(job).toMatchObject({ title: "Untitled role", company: "Unknown company", location: "Not specified", type: "Job", tags: [], url: "" });
  });

  test("marks remote jobs in the location", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => ({ data: [makeApiJob(1, { remote: true, location: "" })] }) });
    const [job] = await fetchLiveJobs();
    expect(job.location).toBe("Anywhere (Remote)");
  });

  test("only keeps normal http(s) links", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => ({ data: [makeApiJob(1, { url: "javascript:alert(1)" })] }) });
    const [job] = await fetchLiveJobs();
    expect(job.url).toBe("");
  });

  test("skips items that have no slug", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => ({ data: [{ title: "no slug" }, makeApiJob(1)] }) });
    expect(await fetchLiveJobs()).toHaveLength(1);
  });

  test("an empty list is a valid result (empty state)", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => ({ data: [] }) });
    expect(await fetchLiveJobs()).toEqual([]);
  });
});

describe("fetchLiveJobs - errors", () => {
  test("network failure gives a readable message", async () => {
    fetch.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(fetchLiveJobs()).rejects.toThrow("Could not reach the live jobs API. Check your internet connection.");
  });

  test("an abort is re-thrown unchanged so the hook can ignore it", async () => {
    const abort = new Error("aborted");
    abort.name = "AbortError";
    fetch.mockRejectedValue(abort);
    await expect(fetchLiveJobs()).rejects.toMatchObject({ name: "AbortError" });
  });

  test("a non-OK HTTP status mentions the status code", async () => {
    fetch.mockResolvedValue({ ok: false, status: 503 });
    await expect(fetchLiveJobs()).rejects.toThrow("The live jobs API returned an error (status 503).");
  });

  test("unreadable JSON gives a readable message", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => { throw new SyntaxError("bad json"); } });
    await expect(fetchLiveJobs()).rejects.toThrow("The live jobs API sent a response we could not read.");
  });

  test("JSON in an unexpected shape gives a readable message", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => ({ something: "else" }) });
    await expect(fetchLiveJobs()).rejects.toThrow("The live jobs API sent data in an unexpected format.");
    fetch.mockResolvedValue({ ok: true, json: async () => ({ data: "not an array" }) });
    await expect(fetchLiveJobs()).rejects.toThrow("unexpected format");
  });
});
