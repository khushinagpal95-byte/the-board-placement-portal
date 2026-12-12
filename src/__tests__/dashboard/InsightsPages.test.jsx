import React from "react";
import { screen, within } from "@testing-library/react";
import { Routes, Route } from "react-router-dom";
import StudentInsights from "../../pages/student/StudentInsights.jsx";
import RecruiterInsights from "../../pages/recruiter/RecruiterInsights.jsx";
import { renderWithProviders, resetStore } from "../../test/testUtils.jsx";
import { useJobStore } from "../../store/useJobStore.js";
import { SEED_JOBS } from "../../data/constants.js";

/* INTEGRATION TESTS: the real page + the real Zustand store + the real stats functions together. */

beforeEach(() => resetStore());

const statValue = (label) => within(screen.getByRole("group", { name: label }));

describe("StudentInsights dashboard", () => {
  const renderPage = () =>
    renderWithProviders(<Routes><Route path="/student/insights" element={<StudentInsights />} /></Routes>, { route: "/student/insights", role: "student" });

  test("a new student sees zeros, empty states and the demo-data notice", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Placement insights" })).toBeInTheDocument();
    expect(screen.getByText("Demo data")).toBeInTheDocument();
    expect(screen.getByText(/not real placement statistics/i)).toBeInTheDocument();

    expect(statValue("Applications").getByText("0")).toBeInTheDocument();
    expect(statValue("Profile completion").getByText("0%")).toBeInTheDocument();
    expect(screen.getByText("No applications yet")).toBeInTheDocument();
    expect(screen.getByText("No skills on your profile")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse jobs" })).toHaveAttribute("href", "/student");
    expect(screen.getByRole("link", { name: "Go to profile" })).toHaveAttribute("href", "/student/profile");
  });

  test("sets the browser tab title", () => {
    renderPage();
    expect(document.title).toBe("Placement insights · The Board");
  });

  test("shows real numbers from the store after the student applies and saves", () => {
    const store = useJobStore.getState();
    store.applyToJob("j1");
    store.applyToJob("j2");
    store.toggleSave("j3");
    store.saveProfile({ name: "Priya", branch: "CSE", cgpa: "8", skills: ["React", "SQL"], resumeName: "cv.pdf" });
    renderPage();

    expect(statValue("Applications").getByText("2")).toBeInTheDocument();
    expect(statValue("Saved jobs").getByText("1")).toBeInTheDocument();
    expect(statValue("Profile completion").getByText("100%")).toBeInTheDocument();
    // React: j1, j6. SQL: j2, j3, j6, j7  -> jobs j1, j2, j3, j6, j7 = 5 matching jobs
    expect(statValue("Matching openings").getByText("5")).toBeInTheDocument();

    const status = screen.getByRole("region", { name: "Application status" });
    expect(within(status).getByRole("img")).toHaveAttribute("aria-label", expect.stringContaining("Applications: 2"));
    expect(screen.queryByText("No applications yet")).not.toBeInTheDocument();
  });

  test("marks the skills the student already has in the demand chart", () => {
    useJobStore.getState().saveProfile({ skills: ["SQL"] });
    renderPage();
    const demand = screen.getByRole("list", { name: "Skills in demand" });
    expect(within(demand).getByText("SQL ✓")).toBeInTheDocument();
    expect(within(demand).getByText("AWS")).toBeInTheDocument();
  });
});

describe("RecruiterInsights dashboard", () => {
  const renderPage = () =>
    renderWithProviders(<Routes><Route path="/recruiter/insights" element={<RecruiterInsights />} /></Routes>, { route: "/recruiter/insights", role: "recruiter" });

  test("summarises the demo postings and applicants", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Hiring insights" })).toBeInTheDocument();
    expect(statValue("Active postings").getByText("2")).toBeInTheDocument();
    expect(statValue("Total applicants").getByText("3")).toBeInTheDocument();
    expect(statValue("Shortlist rate").getByText("67%")).toBeInTheDocument();
    expect(statValue("Average CGPA").getByText("8.1")).toBeInTheDocument();

    const perJob = screen.getByRole("list", { name: "Applicants per posting" });
    expect(within(perJob).getByText("Software Engineer — New Grad")).toBeInTheDocument();
    expect(screen.getAllByRole("progressbar")).toHaveLength(4); // the 4 funnel steps
  });

  test("updates when the recruiter changes an applicant's status", () => {
    useJobStore.getState().changeApplicantStatus("j4", "a2", "Offer");
    renderPage();
    // 3 applicants: Shortlisted, Offer, Interview -> 3 of 3 moved forward
    expect(statValue("Shortlist rate").getByText("100%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Offer" })).toHaveAttribute("aria-valuenow", "33");
  });

  test("with no postings it shows a call to action instead of empty charts", () => {
    useJobStore.setState({ jobs: SEED_JOBS.filter((j) => !j.postedByRecruiter) });
    renderPage();
    expect(screen.getByText("No postings yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Post a job" })).toHaveAttribute("href", "/recruiter/post");
    expect(screen.queryByRole("group", { name: "Total applicants" })).not.toBeInTheDocument();
  });

  test("with postings but no applicants it shows empty chart messages", () => {
    useJobStore.setState({ applicantsByJob: {} });
    renderPage();
    expect(statValue("Total applicants").getByText("0")).toBeInTheDocument();
    expect(statValue("Average CGPA").getByText("—")).toBeInTheDocument();
    expect(screen.getByText(/No applicants yet\. Their status will appear here/)).toBeInTheDocument();
    expect(screen.getByText("The funnel appears once someone applies.")).toBeInTheDocument();
    expect(screen.getByText(/No applicants yet: Software Engineer — New Grad, Full Stack Developer/)).toBeInTheDocument();
  });
});
