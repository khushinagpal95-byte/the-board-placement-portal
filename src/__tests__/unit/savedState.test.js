import { loadSavedState, STORAGE_KEY } from "../../store/savedState.js";
import { SEED_JOBS, SEED_APPLICANTS, EMPTY_PROFILE } from "../../data/constants.js";

/* These tests protect the data users already have in localStorage:
   good data must load unchanged, broken data must never crash the app. */

const defaults = { jobs: SEED_JOBS, savedIds: [], applications: {}, applicantsByJob: SEED_APPLICANTS, profile: EMPTY_PROFILE };
const store = (value) => localStorage.setItem(STORAGE_KEY, JSON.stringify(value));

describe("loadSavedState", () => {
  test("returns the defaults when nothing is saved", () => {
    expect(loadSavedState(defaults)).toBe(defaults);
  });

  test("loads previously saved, valid data unchanged", () => {
    const saved = {
      jobs: [{ id: "a", title: "T", company: "C", location: "L", ctc: 5, experience: 0, skills: ["React"] }],
      savedIds: ["a"],
      applications: { a: { status: "Applied" } },
      applicantsByJob: { a: [] },
      profile: { name: "Priya", branch: "CSE", cgpa: "8", skills: ["React"], resumeName: "cv.pdf" },
    };
    store(saved);
    expect(loadSavedState(defaults)).toEqual(saved);
  });

  test("ignores saved data that is not an object", () => {
    store(["not", "an", "object"]);
    expect(loadSavedState(defaults)).toBe(defaults);
  });

  test("falls back to default jobs when a saved job has the wrong shape", () => {
    store({ jobs: [{ id: "a", title: "missing fields" }] });
    expect(loadSavedState(defaults).jobs).toBe(SEED_JOBS);
  });

  test("keeps only string ids in savedIds", () => {
    store({ savedIds: ["j1", 5, null, "j2"] });
    expect(loadSavedState(defaults).savedIds).toEqual(["j1", "j2"]);
  });

  test("profile: unknown fields and wrong types are ignored", () => {
    store({ profile: { name: "Priya", cgpa: 8.2, hacker: "x", skills: "React" } });
    const profile = loadSavedState(defaults).profile;
    expect(profile.name).toBe("Priya");
    expect(profile.cgpa).toBe("");        // number instead of text -> default kept
    expect(profile.skills).toEqual([]);   // text instead of an array -> default kept
    expect(profile.hacker).toBeUndefined();
  });
});
