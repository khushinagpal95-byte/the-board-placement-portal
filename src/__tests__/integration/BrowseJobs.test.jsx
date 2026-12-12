import React from "react";
import { screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Routes, Route } from "react-router-dom";
import BrowseJobs from "../../pages/student/BrowseJobs.jsx";
import { renderWithProviders, resetStore } from "../../test/testUtils.jsx";
import { useJobStore } from "../../store/useJobStore.js";
import { SEED_JOBS } from "../../data/constants.js";
import { okResponse } from "../../test/fixtures.js";

/* INTEGRATION TESTS for the main student page: search, filters, sorting, pagination,
   saving a job and opening its detail page - all working together with the real store. */

const renderBrowse = (route = "/student") =>
  renderWithProviders(
    <Routes>
      <Route path="/student" element={<BrowseJobs />} />
      <Route path="/student/jobs/:jobId" element={<div>Job detail page</div>} />
    </Routes>,
    { route, role: "student" }
  );

// each job row is: row > (left block) > (title, company line, skills). The title is the first child of the left block.
const rowTitles = () =>
  Array.from(document.querySelectorAll(".row-hover")).map((row) => row.firstElementChild.firstElementChild.textContent);

beforeEach(() => {
  resetStore();
  global.fetch = jest.fn().mockResolvedValue(okResponse(3));
});
afterEach(() => { delete global.fetch; });

describe("BrowseJobs - listing and pagination", () => {
  test("shows the first 5 of 8 demo jobs with a Demo data badge", () => {
    renderBrowse();
    expect(screen.getByText("Demo data")).toBeInTheDocument();
    expect(screen.getByText("8 openings")).toBeInTheDocument();
    expect(rowTitles()).toEqual([
      "Frontend Engineer Intern", "Backend Developer", "Data Analyst — Grad Program",
      "Software Engineer — New Grad", "UI/UX Design Intern",
    ]);
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  test("Next shows the remaining 3 jobs and Previous goes back", async () => {
    renderBrowse();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
    expect(rowTitles()).toEqual(["Full Stack Developer", "Cloud Support Engineer", "Machine Learning Intern"]);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  test("a page number in the URL is restored", () => {
    renderBrowse("/student?page=2");
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  });
});

describe("BrowseJobs - search and filters", () => {
  test("search waits for the debounce, then filters by title or company", async () => {
    renderBrowse();
    await userEvent.type(screen.getByRole("textbox", { name: "Search role or company" }), "northwind");
    // debounce is 400 ms; findByText keeps retrying until the list has been filtered
    expect(await screen.findByText("2 openings")).toBeInTheDocument();
    expect(rowTitles()).toEqual(["Frontend Engineer Intern", "UI/UX Design Intern"]);
    expect(screen.getByTestId("location")).toHaveTextContent("q=northwind");
  });

  test("search text from the URL is applied on load", () => {
    renderBrowse("/student?q=solace");
    expect(screen.getByText("2 openings")).toBeInTheDocument();
  });

  test("clicking a skill pill filters the jobs", async () => {
    renderBrowse();
    await userEvent.click(screen.getByRole("button", { name: "AWS" }));
    expect(screen.getByText("3 openings")).toBeInTheDocument(); // j2, j4, j7
    expect(screen.queryByText("Frontend Engineer Intern")).not.toBeInTheDocument();
  });

  test("the location dropdown filters the jobs", async () => {
    renderBrowse();
    await userEvent.selectOptions(screen.getByLabelText("Location"), "Pune");
    expect(screen.getByText("2 openings")).toBeInTheDocument();
    expect(rowTitles()).toEqual(["Backend Developer", "Full Stack Developer"]);
  });

  test("the CTC band filter works", async () => {
    renderBrowse();
    await userEvent.click(screen.getByRole("button", { name: "15+ LPA" }));
    expect(screen.getByText("1 opening")).toBeInTheDocument();
    expect(rowTitles()).toEqual(["Software Engineer — New Grad"]);
  });

  test("shows the empty state when no job matches", async () => {
    renderBrowse();
    await userEvent.click(screen.getByRole("button", { name: "Figma" }));
    await userEvent.click(screen.getByRole("button", { name: "Java" }));
    expect(screen.getByText("0 openings")).toBeInTheDocument();
    expect(screen.getByText(/Nothing matches these filters/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Next" })).not.toBeInTheDocument();
  });
});

describe("BrowseJobs - sorting", () => {
  test("sorts by CTC high to low", async () => {
    renderBrowse();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Sort jobs" }), "ctc-high");
    expect(rowTitles()[0]).toBe("Software Engineer — New Grad"); // 18 LPA
  });

  test("sorts by title A to Z", async () => {
    renderBrowse();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Sort jobs" }), "title");
    expect(rowTitles()[0]).toBe("Backend Developer");
  });
});

describe("BrowseJobs - actions", () => {
  test("the bookmark button saves and un-saves a job in the store", async () => {
    renderBrowse();
    await userEvent.click(screen.getAllByRole("button", { name: "Save job" })[0]);
    expect(useJobStore.getState().savedIds).toEqual(["j1"]);
    // the same button now says "Remove from saved"
    await userEvent.click(screen.getByRole("button", { name: "Remove from saved" }));
    expect(useJobStore.getState().savedIds).toEqual([]);
  });

  test("clicking a job opens its detail page", async () => {
    renderBrowse();
    await userEvent.click(screen.getByText("Backend Developer"));
    expect(screen.getByText("Job detail page")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/student/jobs/j2");
  });

  test("an applied job shows its status on the list", () => {
    useJobStore.getState().applyToJob("j1");
    renderBrowse();
    const firstRow = document.querySelector(".row-hover");
    expect(within(firstRow).getByText("Applied")).toBeInTheDocument();
  });

  test("a recruiter-added job appears in the list (shared store)", () => {
    useJobStore.getState().addJob({ ...SEED_JOBS[0], id: "new1", title: "Brand New Role" });
    renderBrowse();
    expect(rowTitles()[0]).toBe("Brand New Role");
  });
});

describe("BrowseJobs - live jobs tab", () => {
  test("switching to the Live tab loads jobs from the (mocked) API", async () => {
    renderBrowse();
    await userEvent.click(screen.getByRole("tab", { name: "Live jobs (API)" }));
    expect(await screen.findByText("Live Job 1")).toBeInTheDocument();
    expect(screen.getByText("Live data · Arbeitnow API")).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  test("when the API fails, the user can go back to the demo jobs (fallback)", async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError("offline"));
    renderBrowse("/student?source=live");
    expect(await screen.findByText("Couldn't load live jobs")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Use demo jobs instead" }));
    await waitFor(() => expect(screen.getByText("Demo data")).toBeInTheDocument());
    expect(screen.getByText("8 openings")).toBeInTheDocument();
  });
});
