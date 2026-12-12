import React from "react";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Routes, Route } from "react-router-dom";
import JobDetail from "../../pages/student/JobDetail.jsx";
import { renderWithProviders, resetStore } from "../../test/testUtils.jsx";
import { useJobStore } from "../../store/useJobStore.js";

const renderDetail = (jobId = "j1") =>
  renderWithProviders(
    <Routes>
      <Route path="/student/jobs/:jobId" element={<JobDetail />} />
      <Route path="/student/profile" element={<div>Profile page</div>} />
    </Routes>,
    { route: `/student/jobs/${jobId}`, role: "student" }
  );

const store = () => useJobStore.getState();

beforeEach(() => resetStore());

describe("JobDetail page (dynamic route /student/jobs/:jobId)", () => {
  test("shows the job read from the URL", () => {
    renderDetail("j2");
    expect(screen.getByRole("heading", { name: "Backend Developer" })).toBeInTheDocument();
    expect(screen.getByText(/Ferrous Systems India · Pune · ₹12 LPA/)).toBeInTheDocument();
    expect(screen.getByText(/one prior internship/)).toBeInTheDocument();
  });

  test("an unknown job id shows 'Job not found' with a way back", () => {
    renderDetail("does-not-exist");
    expect(screen.getByRole("heading", { name: "Job not found" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to listings" })).toHaveAttribute("href", "/student");
  });

  test("applying without a resume sends the student to the profile page", async () => {
    renderDetail("j1");
    await userEvent.click(screen.getByRole("button", { name: "Apply now" }));
    expect(screen.getByText("Profile page")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Add a resume in your profile before applying");
    expect(store().applications.j1).toBeUndefined();
  });

  test("applying with a resume saves the application, and Withdraw removes it", async () => {
    store().saveProfile({ resumeName: "cv.pdf" });
    renderDetail("j1");
    await userEvent.click(screen.getByRole("button", { name: "Apply now" }));
    expect(store().applications.j1).toEqual({ status: "Applied" });
    expect(screen.getByText("Applied — Applied")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Withdraw" }));
    expect(store().applications.j1).toBeUndefined();
    expect(screen.getByRole("button", { name: "Apply now" })).toBeInTheDocument();
  });

  test("a simulated server failure rolls the application back (optimistic update)", async () => {
    store().saveProfile({ resumeName: "cv.pdf" });
    renderDetail("j1");
    await userEvent.click(screen.getByLabelText(/Simulate a failed apply/));
    await userEvent.click(screen.getByRole("button", { name: "Apply now" }));
    expect(store().applications.j1).toBeDefined(); // shown immediately...

    // ...then removed after the fake 0.7 second "server answer"
    await waitFor(() => expect(store().applications.j1).toBeUndefined(), { timeout: 2500 });
    expect(await screen.findByText(/rolled back/)).toBeInTheDocument();
  });

  test("Save for later toggles the saved state", async () => {
    renderDetail("j1");
    await userEvent.click(screen.getByRole("button", { name: "Save for later" }));
    expect(store().savedIds).toContain("j1");
    expect(screen.getByRole("button", { name: "Saved" })).toBeInTheDocument();
  });
});
