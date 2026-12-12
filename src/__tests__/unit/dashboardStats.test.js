import {
  ALL_STATUSES, countByStatus, statusCountsToChartData, getProfileCompletion,
  getSkillDemand, getStudentStats, getRecruiterStats,
} from "../../utils/dashboardStats.js";
import { SEED_JOBS, SEED_APPLICANTS, EMPTY_PROFILE } from "../../data/constants.js";

/* UNIT TESTS for the numbers shown on the dashboards. Small, hand-checkable data sets are used. */

describe("countByStatus", () => {
  test("counts each status and starts every status at 0", () => {
    expect(countByStatus(["Applied", "Offer", "Applied"])).toEqual({
      Applied: 2, Shortlisted: 0, Interview: 0, Offer: 1, Rejected: 0,
    });
  });

  test("ignores unknown statuses and handles an empty list", () => {
    expect(countByStatus(["Weird"]).Applied).toBe(0);
    expect(Object.values(countByStatus([])).every((n) => n === 0)).toBe(true);
  });
});

describe("statusCountsToChartData", () => {
  test("returns one entry per status, in order, with a colour", () => {
    const data = statusCountsToChartData(countByStatus(["Offer"]));
    expect(data.map((d) => d.label)).toEqual(ALL_STATUSES);
    expect(data.find((d) => d.label === "Offer")).toMatchObject({ value: 1 });
    expect(data.every((d) => d.color)).toBe(true);
  });
});

describe("getProfileCompletion", () => {
  test("empty profile is 0%", () => {
    expect(getProfileCompletion(EMPTY_PROFILE)).toBe(0);
  });
  test("each of the 5 parts is worth 20%", () => {
    expect(getProfileCompletion({ ...EMPTY_PROFILE, name: "Priya" })).toBe(20);
    expect(getProfileCompletion({ name: "P", branch: "CSE", cgpa: "8", skills: ["React"], resumeName: "" })).toBe(80);
    expect(getProfileCompletion({ name: "P", branch: "CSE", cgpa: "8", skills: ["React"], resumeName: "cv.pdf" })).toBe(100);
  });
});

describe("getSkillDemand", () => {
  test("counts jobs per skill, biggest first, ties alphabetical", () => {
    const jobs = [{ skills: ["SQL", "React"] }, { skills: ["React"] }, { skills: ["Go"] }];
    expect(getSkillDemand(jobs)).toEqual([
      { skill: "React", count: 2 }, { skill: "Go", count: 1 }, { skill: "SQL", count: 1 },
    ]);
  });
  test("no jobs -> empty list", () => {
    expect(getSkillDemand([])).toEqual([]);
  });
});

describe("getStudentStats", () => {
  const base = { jobs: SEED_JOBS, applications: {}, savedIds: [], profile: EMPTY_PROFILE };

  test("a brand-new student has all zeros and no matches", () => {
    const stats = getStudentStats(base);
    expect(stats).toMatchObject({
      applicationCount: 0, savedCount: 0, profileCompletion: 0, matchingJobs: 0,
      avgAppliedCtc: null, hasProfileSkills: false, totalJobs: 8, typeData: [],
    });
  });

  test("counts applications, job types and the average CTC of applied jobs", () => {
    const stats = getStudentStats({
      ...base,
      applications: { j1: { status: "Applied" }, j2: { status: "Interview" } }, // j1 internship 8 LPA, j2 full-time 12 LPA
    });
    expect(stats.applicationCount).toBe(2);
    expect(stats.statusCounts).toMatchObject({ Applied: 1, Interview: 1 });
    expect(stats.avgAppliedCtc).toBe(10);
    expect(stats.typeData).toEqual([{ label: "Internship", value: 1 }, { label: "Full-time", value: 1 }]);
  });

  test("ignores applications and saved jobs whose job no longer exists", () => {
    const stats = getStudentStats({ ...base, applications: { gone: { status: "Applied" } }, savedIds: ["gone", "j1"] });
    expect(stats.applicationCount).toBe(0);
    expect(stats.savedCount).toBe(1);
  });

  test("counts jobs that need at least one of the student's skills", () => {
    const profile = { ...EMPTY_PROFILE, skills: ["Figma"] }; // only j5 asks for Figma
    const stats = getStudentStats({ ...base, profile });
    expect(stats.hasProfileSkills).toBe(true);
    expect(stats.matchingJobs).toBe(1);
  });

  test("marks which of the top skills the student already has", () => {
    const profile = { ...EMPTY_PROFILE, skills: ["SQL"] };
    const demand = getStudentStats({ ...base, profile }).skillDemand;
    expect(demand.length).toBeLessThanOrEqual(6);
    expect(demand.find((d) => d.skill === "SQL").hasSkill).toBe(true);
    expect(demand.find((d) => d.skill === "AWS").hasSkill).toBe(false);
  });
});

describe("getRecruiterStats", () => {
  test("uses only recruiter-posted jobs (j4 and j6 in the demo data)", () => {
    const stats = getRecruiterStats({ jobs: SEED_JOBS, applicantsByJob: SEED_APPLICANTS });
    expect(stats.postingCount).toBe(2);
    expect(stats.totalApplicants).toBe(3);
    expect(stats.statusCounts).toMatchObject({ Applied: 1, Shortlisted: 1, Interview: 1 });
    expect(stats.applicantsPerJob).toEqual([
      { label: "Software Engineer — New Grad", value: 2 },
      { label: "Full Stack Developer", value: 1 },
    ]);
  });

  test("shortlist rate counts shortlisted, interview and offer", () => {
    // demo data: 3 applicants, 2 of them (Shortlisted + Interview) moved forward = 67%
    const stats = getRecruiterStats({ jobs: SEED_JOBS, applicantsByJob: SEED_APPLICANTS });
    expect(stats.shortlistRate).toBe(67);
  });

  test("average CGPA and average CTC are rounded to one decimal", () => {
    const stats = getRecruiterStats({ jobs: SEED_JOBS, applicantsByJob: SEED_APPLICANTS });
    expect(stats.avgCgpa).toBe(8.1); // (8.4 + 7.9 + 8.1) / 3 = 8.133...
    expect(stats.avgCtc).toBe(16.5); // (18 + 15) / 2
  });

  test("funnel: the first step is everyone, later steps count only people who moved forward", () => {
    const applicantsByJob = {
      j4: [
        { id: "1", cgpa: "8", status: "Applied" },
        { id: "2", cgpa: "8", status: "Shortlisted" },
        { id: "3", cgpa: "8", status: "Offer" },
        { id: "4", cgpa: "8", status: "Rejected" },
      ],
    };
    const { funnel } = getRecruiterStats({ jobs: SEED_JOBS, applicantsByJob });
    expect(funnel.map((s) => [s.label, s.count])).toEqual([
      ["Applied", 4], ["Shortlisted", 2], ["Interview", 1], ["Offer", 1],
    ]);
    expect(funnel[1].percent).toBe(50);
  });

  test("a recruiter with no postings gets zeros and null averages", () => {
    const jobs = SEED_JOBS.filter((j) => !j.postedByRecruiter);
    const stats = getRecruiterStats({ jobs, applicantsByJob: {} });
    expect(stats).toMatchObject({ postingCount: 0, totalApplicants: 0, shortlistRate: 0, avgCgpa: null, avgCtc: null });
  });

  test("lists postings that have no applicants", () => {
    const stats = getRecruiterStats({ jobs: SEED_JOBS, applicantsByJob: { j4: [] } });
    expect(stats.jobsWithoutApplicants).toEqual(["Software Engineer — New Grad", "Full Stack Developer"]);
  });
});
