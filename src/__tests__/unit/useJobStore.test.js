import { useJobStore } from "../../store/useJobStore.js";
import { STORAGE_KEY } from "../../store/savedState.js";
import { SEED_JOBS } from "../../data/constants.js";

/* The Zustand store is the heart of the app. We call its actions directly and read the state back. */

const state = () => useJobStore.getState();
const newJob = { id: "n1", title: "New Role", company: "Me", location: "Pune", ctc: 9, experience: 0, skills: ["React"], type: "Full-time", postedByRecruiter: true };

beforeEach(() => state().resetDemoData());

describe("recruiter actions", () => {
  test("addJob puts the job first and creates an empty applicants list", () => {
    state().addJob(newJob);
    expect(state().jobs[0]).toEqual(newJob);
    expect(state().jobs).toHaveLength(SEED_JOBS.length + 1);
    expect(state().applicantsByJob.n1).toEqual([]);
  });

  test("updateJob changes only the given fields of one job", () => {
    state().updateJob("j4", { title: "Renamed", ctc: 20 });
    const job = state().jobs.find((j) => j.id === "j4");
    expect(job.title).toBe("Renamed");
    expect(job.ctc).toBe(20);
    expect(job.company).toBe("Solace Cloud"); // untouched
  });

  test("deleteJob also removes saved ids, applications and applicants of that job", () => {
    state().toggleSave("j4");
    state().applyToJob("j4");
    state().deleteJob("j4");
    expect(state().jobs.find((j) => j.id === "j4")).toBeUndefined();
    expect(state().savedIds).not.toContain("j4");
    expect(state().applications.j4).toBeUndefined();
    expect(state().applicantsByJob.j4).toBeUndefined();
  });

  test("changeApplicantStatus updates one applicant", () => {
    state().changeApplicantStatus("j4", "a2", "Offer");
    const list = state().applicantsByJob.j4;
    expect(list.find((a) => a.id === "a2").status).toBe("Offer");
    expect(list.find((a) => a.id === "a1").status).toBe("Shortlisted"); // untouched
  });
});

describe("student actions", () => {
  test("toggleSave saves and then un-saves a job", () => {
    state().toggleSave("j1");
    expect(state().savedIds).toEqual(["j1"]);
    state().toggleSave("j1");
    expect(state().savedIds).toEqual([]);
  });

  test("applyToJob starts at 'Applied' and removeApplication withdraws it", () => {
    state().applyToJob("j1");
    expect(state().applications.j1).toEqual({ status: "Applied" });
    state().removeApplication("j1");
    expect(state().applications.j1).toBeUndefined();
  });

  test("saveProfile merges changes into the profile", () => {
    state().saveProfile({ name: "Priya" });
    state().saveProfile({ branch: "CSE" });
    expect(state().profile).toMatchObject({ name: "Priya", branch: "CSE" });
  });
});

describe("persistence and reset", () => {
  test("every change is written to localStorage", () => {
    state().addJob(newJob);
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(saved.jobs[0].id).toBe("n1");
  });

  test("resetDemoData brings back the original demo data", () => {
    state().addJob(newJob);
    state().toggleSave("j1");
    state().resetDemoData();
    expect(state().jobs).toEqual(SEED_JOBS);
    expect(state().savedIds).toEqual([]);
  });
});
