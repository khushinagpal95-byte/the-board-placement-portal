import React from "react";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Routes, Route } from "react-router-dom";
import MyPostings from "../../pages/recruiter/MyPostings.jsx";
import PostJob from "../../pages/recruiter/PostJob.jsx";
import EditJob from "../../pages/recruiter/EditJob.jsx";
import { renderWithProviders, resetStore } from "../../test/testUtils.jsx";
import { useJobStore } from "../../store/useJobStore.js";
import { SEED_JOBS } from "../../data/constants.js";

/* CRUD workflow of the recruiter: Create (PostJob), Read (MyPostings), Update (EditJob), Delete (MyPostings). */

const store = () => useJobStore.getState();

const renderRecruiter = (route) =>
  renderWithProviders(
    <Routes>
      <Route path="/recruiter" element={<MyPostings />} />
      <Route path="/recruiter/post" element={<PostJob />} />
      <Route path="/recruiter/edit/:jobId" element={<EditJob />} />
    </Routes>,
    { route, role: "recruiter" }
  );

beforeEach(() => resetStore());

describe("Read: MyPostings", () => {
  test("lists only the recruiter's own postings with applicant counts", () => {
    renderRecruiter("/recruiter");
    expect(screen.getByText("Software Engineer — New Grad")).toBeInTheDocument();
    expect(screen.getByText("Full Stack Developer")).toBeInTheDocument();
    expect(screen.queryByText("Backend Developer")).not.toBeInTheDocument(); // not posted by a recruiter
    expect(screen.getByRole("button", { name: "2 applicants" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1 applicant" })).toBeInTheDocument();
  });

  test("opening the applicants panel lets the recruiter change a status", async () => {
    renderRecruiter("/recruiter");
    await userEvent.click(screen.getByRole("button", { name: "2 applicants" }));
    expect(screen.getByText("Aarav Mehta")).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Status for Diya Kulkarni" }), "Offer");
    expect(store().applicantsByJob.j4.find((a) => a.id === "a2").status).toBe("Offer");
  });

  test("shows an empty state when the recruiter has no postings", () => {
    useJobStore.setState({ jobs: SEED_JOBS.filter((j) => !j.postedByRecruiter) });
    renderRecruiter("/recruiter");
    expect(screen.getByText("You haven't posted anything yet.")).toBeInTheDocument();
  });
});

describe("Delete: MyPostings", () => {
  test("asks for confirmation, and Cancel keeps the job", async () => {
    renderRecruiter("/recruiter");
    await userEvent.click(screen.getByRole("button", { name: "Delete Full Stack Developer" }));
    expect(screen.getByRole("dialog", { name: "Delete this job?" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(store().jobs.some((j) => j.id === "j6")).toBe(true);
  });

  test("confirming removes the job and everything attached to it", async () => {
    store().toggleSave("j6");
    renderRecruiter("/recruiter");
    await userEvent.click(screen.getByRole("button", { name: "Delete Full Stack Developer" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));

    expect(store().jobs.some((j) => j.id === "j6")).toBe(false);
    expect(store().savedIds).not.toContain("j6");
    expect(store().applicantsByJob.j6).toBeUndefined();
    expect(screen.queryByText("Full Stack Developer")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Job removed");
  });
});

describe("Create: PostJob", () => {
  const fill = async (title, location, ctc) => {
    await userEvent.type(screen.getByLabelText("Title"), title);
    await userEvent.type(screen.getByLabelText("Location"), location);
    await userEvent.type(screen.getByLabelText("CTC (LPA)"), ctc);
  };

  test("an invalid form shows errors and creates nothing", async () => {
    renderRecruiter("/recruiter/post");
    const before = store().jobs.length;
    await userEvent.click(screen.getByRole("button", { name: "Publish job" }));
    expect(screen.getByText("Job title is required.")).toBeInTheDocument();
    expect(screen.getByText("Location is required.")).toBeInTheDocument();
    expect(screen.getByText("CTC is required.")).toBeInTheDocument();
    expect(store().jobs).toHaveLength(before);
  });

  test("a valid form creates the job, shows a toast and returns to the list", async () => {
    renderRecruiter("/recruiter/post");
    await fill("Platform Engineer", "Chennai", "14");
    await userEvent.type(screen.getByLabelText("Skills (comma separated)"), "Go, AWS");
    await userEvent.click(screen.getByRole("button", { name: "Publish job" }));

    const created = store().jobs[0];
    expect(created).toMatchObject({ title: "Platform Engineer", location: "Chennai", ctc: 14, skills: ["Go", "AWS"], postedByRecruiter: true });
    expect(screen.getByTestId("location")).toHaveTextContent("/recruiter");
    expect(screen.getByText("Platform Engineer")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Job posted");
  });
});

describe("Update: EditJob", () => {
  test("the form is pre-filled and saving updates the job", async () => {
    renderRecruiter("/recruiter/edit/j4");
    const title = screen.getByLabelText("Title");
    expect(title).toHaveValue("Software Engineer — New Grad");

    await userEvent.clear(title);
    await userEvent.type(title, "Senior Engineer");
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(store().jobs.find((j) => j.id === "j4").title).toBe("Senior Engineer");
    expect(screen.getByTestId("location")).toHaveTextContent("/recruiter");
  });

  test("an unknown job, or one the recruiter did not post, cannot be edited", () => {
    renderRecruiter("/recruiter/edit/j1"); // j1 is a seed job (postedByRecruiter: false)
    expect(screen.getByRole("heading", { name: "Job not found" })).toBeInTheDocument();
  });
});
