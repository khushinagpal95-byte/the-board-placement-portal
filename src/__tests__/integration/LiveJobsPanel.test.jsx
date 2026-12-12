import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LiveJobsPanel from "../../components/LiveJobsPanel.jsx";
import { okResponse } from "../../test/fixtures.js";

/* All four states of the live-jobs panel: loading, error (+ retry), empty and success.
   The API is mocked, so these tests pass even without internet. */

const renderPanel = (props = {}) =>
  render(<LiveJobsPanel q="" sortKey="default" page={1} onPageChange={() => {}} onUseDemo={() => {}} {...props} />);

beforeEach(() => { global.fetch = jest.fn(); });
afterEach(() => { delete global.fetch; });

describe("LiveJobsPanel", () => {
  test("loading state is shown first", async () => {
    fetch.mockResolvedValue(okResponse(2));
    renderPanel();
    expect(screen.getByText("Loading live jobs from the Arbeitnow API…")).toBeInTheDocument();
    expect(await screen.findByText("Live Job 1")).toBeInTheDocument(); // let it finish
  });

  test("success state lists the jobs with a Live data badge", async () => {
    fetch.mockResolvedValue(okResponse(3));
    renderPanel();
    expect(await screen.findByText("Live Job 3")).toBeInTheDocument();
    expect(screen.getByText("Live data · Arbeitnow API")).toBeInTheDocument();
    expect(screen.getByText(/3 openings/)).toBeInTheDocument();
  });

  test("error state offers Retry and, after Retry succeeds, shows the jobs", async () => {
    fetch.mockRejectedValueOnce(new TypeError("offline")).mockResolvedValueOnce(okResponse(2));
    renderPanel();
    expect(await screen.findByText("Couldn't load live jobs")).toBeInTheDocument();
    expect(screen.getByText(/Could not reach the live jobs API/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Live Job 1")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test("a server error shows the status code", async () => {
    fetch.mockResolvedValue({ ok: false, status: 500 });
    renderPanel();
    expect(await screen.findByText(/status 500/)).toBeInTheDocument();
  });

  test("'Use demo jobs instead' calls the fallback handler", async () => {
    fetch.mockRejectedValue(new TypeError("offline"));
    const onUseDemo = jest.fn();
    renderPanel({ onUseDemo });
    await userEvent.click(await screen.findByRole("button", { name: "Use demo jobs instead" }));
    expect(onUseDemo).toHaveBeenCalledTimes(1);
  });

  test("empty state when the search matches nothing", async () => {
    fetch.mockResolvedValue(okResponse(3));
    renderPanel({ q: "zzzzz" });
    expect(await screen.findByText("No live jobs match your search. Try a different word.")).toBeInTheDocument();
  });

  test("the search text filters live jobs", async () => {
    fetch.mockResolvedValue(okResponse(3));
    renderPanel({ q: "company 2" });
    expect(await screen.findByText("Live Job 2")).toBeInTheDocument();
    expect(screen.queryByText("Live Job 1")).not.toBeInTheDocument();
  });

  test("shows 8 jobs per page and pages through the rest", async () => {
    fetch.mockResolvedValue(okResponse(10));
    const onPageChange = jest.fn();
    renderPanel({ onPageChange });
    expect(await screen.findByText("Live Job 8")).toBeInTheDocument();
    expect(screen.queryByText("Live Job 9")).not.toBeInTheDocument();
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  test("page 2 shows the remaining jobs", async () => {
    fetch.mockResolvedValue(okResponse(10));
    renderPanel({ page: 2 });
    expect(await screen.findByText("Live Job 9")).toBeInTheDocument();
    expect(screen.getByText("Live Job 10")).toBeInTheDocument();
    expect(screen.queryByText("Live Job 1")).not.toBeInTheDocument();
  });
});
