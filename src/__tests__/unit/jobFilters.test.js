import { matchesSearch, filterJobs, sortJobs, paginate } from "../../utils/jobFilters.js";
import { SEED_JOBS } from "../../data/constants.js";

/* UNIT TESTS for search / filter / sort / pagination.
   They use the real demo jobs (j1 ... j8) so the expected results are easy to check by eye. */

const noFilters = { q: "", location: "All", ctc: "All", exp: "All", skills: [] };
const ids = (jobs) => jobs.map((j) => j.id);

describe("matchesSearch", () => {
  test("an empty search matches everything", () => {
    expect(matchesSearch(SEED_JOBS[0], "")).toBe(true);
  });

  test("matches title or company, ignoring case", () => {
    expect(matchesSearch(SEED_JOBS[0], "FRONTEND")).toBe(true);
    expect(matchesSearch(SEED_JOBS[0], "northwind")).toBe(true);
    expect(matchesSearch(SEED_JOBS[0], "python")).toBe(false);
  });

  test("also searches the tags of live jobs", () => {
    const live = { title: "Dev", company: "Acme", tags: ["Remote", "Go"] };
    expect(matchesSearch(live, "remote")).toBe(true);
  });
});

describe("filterJobs", () => {
  test("no filters returns every job", () => {
    expect(filterJobs(SEED_JOBS, noFilters)).toHaveLength(8);
  });

  test("filters by search text", () => {
    expect(ids(filterJobs(SEED_JOBS, { ...noFilters, q: "northwind" }))).toEqual(["j1", "j5"]);
  });

  test("filters by location", () => {
    expect(ids(filterJobs(SEED_JOBS, { ...noFilters, location: "Pune" }))).toEqual(["j2", "j6"]);
  });

  test("filters by CTC band (edges belong to the lower band)", () => {
    expect(ids(filterJobs(SEED_JOBS, { ...noFilters, ctc: "0-5" }))).toEqual(["j5"]);
    expect(ids(filterJobs(SEED_JOBS, { ...noFilters, ctc: "15+" }))).toEqual(["j4"]);
  });

  test("filters by experience band", () => {
    expect(ids(filterJobs(SEED_JOBS, { ...noFilters, exp: "1-2" }))).toEqual(["j2", "j6"]);
    expect(filterJobs(SEED_JOBS, { ...noFilters, exp: "3+" })).toEqual([]);
  });

  test("a job must have ALL the selected skills", () => {
    expect(ids(filterJobs(SEED_JOBS, { ...noFilters, skills: ["React"] }))).toEqual(["j1", "j6"]);
    expect(ids(filterJobs(SEED_JOBS, { ...noFilters, skills: ["AWS", "SQL"] }))).toEqual(["j2", "j7"]);
  });

  test("combines several filters", () => {
    const result = filterJobs(SEED_JOBS, { ...noFilters, location: "Pune", skills: ["React"] });
    expect(ids(result)).toEqual(["j6"]);
  });

  test("returns an empty list when nothing matches (the empty state)", () => {
    expect(filterJobs(SEED_JOBS, { ...noFilters, skills: ["Figma", "Java"] })).toEqual([]);
  });
});

describe("sortJobs", () => {
  test("sorts by CTC high to low and low to high", () => {
    expect(sortJobs(SEED_JOBS, "ctc-high")[0].id).toBe("j4"); // 18 LPA
    expect(sortJobs(SEED_JOBS, "ctc-low")[0].id).toBe("j5");  // 5 LPA
  });

  test("sorts by title A to Z", () => {
    expect(sortJobs(SEED_JOBS, "title")[0].title).toBe("Backend Developer");
  });

  test("default keeps the original order", () => {
    expect(ids(sortJobs(SEED_JOBS, "default"))).toEqual(ids(SEED_JOBS));
  });

  test("never changes the original array", () => {
    const before = ids(SEED_JOBS);
    const sorted = sortJobs(SEED_JOBS, "ctc-high");
    expect(sorted).not.toBe(SEED_JOBS);
    expect(ids(SEED_JOBS)).toEqual(before);
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 8 }, (_, i) => i + 1); // 1..8

  test("returns the first page", () => {
    expect(paginate(items, 1, 5)).toEqual({ pageItems: [1, 2, 3, 4, 5], totalPages: 2, currentPage: 1 });
  });

  test("returns a shorter last page", () => {
    expect(paginate(items, 2, 5)).toEqual({ pageItems: [6, 7, 8], totalPages: 2, currentPage: 2 });
  });

  test("keeps the page number inside the valid range", () => {
    expect(paginate(items, 99, 5).currentPage).toBe(2);
    expect(paginate(items, 0, 5).currentPage).toBe(1);
    expect(paginate(items, -3, 5).currentPage).toBe(1);
  });

  test("an empty list has one empty page", () => {
    expect(paginate([], 1, 5)).toEqual({ pageItems: [], totalPages: 1, currentPage: 1 });
  });
});
