// Fake API data used by the tests (the shape the Arbeitnow API returns).

export function makeApiJob(n, overrides = {}) {
  return {
    slug: `job-${n}`,
    title: `Live Job ${n}`,
    company_name: `Company ${n}`,
    location: "Berlin",
    remote: false,
    job_types: ["full_time"],
    tags: ["react", "remote"],
    description: `<p>Description <b>${n}</b></p>`,
    created_at: 1700000000,
    url: `https://company${n}.test/jobs/${n}`,
    ...overrides,
  };
}

// A fake successful fetch() response containing `count` jobs
export function okResponse(count = 3, overrides = {}) {
  const data = Array.from({ length: count }, (_, i) => makeApiJob(i + 1, overrides));
  return { ok: true, status: 200, json: async () => ({ data }) };
}
