import { STATUS_STEPS } from "../data/constants.js";

/* ---------------------------------------------------------
   Numbers for the Placement Insights dashboards.
   These are PLAIN FUNCTIONS: data in, numbers out. No React inside, so
   they are easy to test and easy to explain.
   Everything is calculated from the data already in the app (the Zustand
   store). Nothing here is invented or fetched from a real placement source.
--------------------------------------------------------- */

// All statuses an applicant/application can have, in display order
export const ALL_STATUSES = [...STATUS_STEPS, "Rejected"];

// Colours for the charts (same palette as the rest of the app)
export const STATUS_CHART_COLORS = {
  Applied: "var(--mustard)",
  Shortlisted: "var(--teal)",
  Interview: "#3E7C8C",
  Offer: "var(--sage)",
  Rejected: "var(--rust)",
};

const roundTo1 = (n) => Math.round(n * 10) / 10;
const average = (numbers) => (numbers.length ? roundTo1(numbers.reduce((a, b) => a + b, 0) / numbers.length) : null);

// ["Applied","Offer","Applied"] -> { Applied: 2, Shortlisted: 0, Interview: 0, Offer: 1, Rejected: 0 }
export function countByStatus(statuses) {
  const counts = Object.fromEntries(ALL_STATUSES.map((s) => [s, 0]));
  for (const status of statuses) {
    if (status in counts) counts[status] += 1; // unknown statuses are ignored
  }
  return counts;
}

// { Applied: 2, ... } -> [{ label: "Applied", value: 2, color: "..." }, ...] (the shape the charts want)
export function statusCountsToChartData(counts) {
  return ALL_STATUSES.map((status) => ({
    label: status,
    value: counts[status] || 0,
    color: STATUS_CHART_COLORS[status],
  }));
}

// Same rule as the Profile page: 5 things count (name, branch, CGPA, one skill, resume)
export function getProfileCompletion(profile) {
  const parts = [profile.name, profile.branch, profile.cgpa, profile.skills.length > 0, profile.resumeName];
  return Math.round((parts.filter(Boolean).length / parts.length) * 100);
}

// How many jobs ask for each skill -> [{ skill: "React", count: 2 }, ...] biggest first
export function getSkillDemand(jobs) {
  const counts = {};
  for (const job of jobs) {
    for (const skill of job.skills) counts[skill] = (counts[skill] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill));
}

/* ---------- student ---------- */
export function getStudentStats({ jobs, applications, savedIds, profile }) {
  // only count applications whose job still exists (same rule as the Applications page)
  const appliedJobs = Object.keys(applications)
    .map((jobId) => ({ job: jobs.find((j) => j.id === jobId), status: applications[jobId].status }))
    .filter((entry) => entry.job);

  const statusCounts = countByStatus(appliedJobs.map((entry) => entry.status));
  const typeCounts = {};
  for (const { job } of appliedJobs) typeCounts[job.type] = (typeCounts[job.type] || 0) + 1;

  const mySkills = profile.skills;
  const matchingJobs = jobs.filter((job) => job.skills.some((s) => mySkills.includes(s))).length;
  const skillDemand = getSkillDemand(jobs)
    .slice(0, 6)
    .map((item) => ({ ...item, hasSkill: mySkills.includes(item.skill) }));

  return {
    applicationCount: appliedJobs.length,
    savedCount: savedIds.filter((id) => jobs.some((j) => j.id === id)).length,
    profileCompletion: getProfileCompletion(profile),
    statusCounts,
    typeData: Object.entries(typeCounts).map(([label, value]) => ({ label, value })),
    avgAppliedCtc: average(appliedJobs.map((entry) => entry.job.ctc)),
    totalJobs: jobs.length,
    matchingJobs,
    hasProfileSkills: mySkills.length > 0,
    skillDemand,
  };
}

/* ---------- recruiter ---------- */
export function getRecruiterStats({ jobs, applicantsByJob }) {
  const postings = jobs.filter((job) => job.postedByRecruiter);
  const perJob = postings.map((job) => ({ job, applicants: applicantsByJob[job.id] || [] }));
  const allApplicants = perJob.flatMap((entry) => entry.applicants);
  const total = allApplicants.length;

  const statusCounts = countByStatus(allApplicants.map((a) => a.status));

  // Funnel: how many applicants reached each stage. "Interview" counts everyone who is at
  // Interview OR Offer, because an offer means they passed the interview.
  // The first step is everybody who applied (including rejected people);
  // after that, rejected applicants are not counted as having moved forward.
  const reached = (fromIndex) =>
    allApplicants.filter((a) => STATUS_STEPS.indexOf(a.status) >= fromIndex).length;
  const funnel = STATUS_STEPS.map((step, index) => {
    const count = index === 0 ? total : reached(index);
    return { label: step, count, percent: total ? Math.round((count / total) * 100) : 0 };
  });

  const advanced = reached(1); // Shortlisted, Interview or Offer

  return {
    postingCount: postings.length,
    totalApplicants: total,
    statusCounts,
    funnel,
    shortlistRate: total ? Math.round((advanced / total) * 100) : 0,
    avgCgpa: average(allApplicants.map((a) => Number(a.cgpa)).filter((n) => !isNaN(n))),
    avgCtc: average(postings.map((j) => j.ctc)),
    applicantsPerJob: perJob.map(({ job, applicants }) => ({ label: job.title, value: applicants.length })),
    jobsWithoutApplicants: perJob.filter((entry) => entry.applicants.length === 0).map((entry) => entry.job.title),
  };
}
