import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import JobRow from "../../components/JobRow.jsx";
import LiveJobRow from "../../components/LiveJobRow.jsx";
import { SEED_JOBS } from "../../data/constants.js";

const job = SEED_JOBS[0]; // j1 - Frontend Engineer Intern

describe("JobRow", () => {
  const setup = (props = {}) => {
    const onOpen = jest.fn();
    const onToggleSave = jest.fn();
    render(<JobRow job={job} saved={false} onOpen={onOpen} onToggleSave={onToggleSave} {...props} />);
    return { onOpen, onToggleSave };
  };

  test("shows the job details", () => {
    setup();
    expect(screen.getByText("Frontend Engineer Intern")).toBeInTheDocument();
    expect(screen.getByText(/Northwind Labs · Bengaluru · Internship/)).toBeInTheDocument();
    expect(screen.getByText("₹8 LPA")).toBeInTheDocument();
    expect(screen.getByText("React")).toBeInTheDocument();
  });

  test("clicking the row opens the job (handler receives the job id)", async () => {
    const { onOpen } = setup();
    await userEvent.click(screen.getByText("Frontend Engineer Intern"));
    expect(onOpen).toHaveBeenCalledWith("j1");
  });

  test("clicking the bookmark toggles save and does NOT open the job", async () => {
    const { onOpen, onToggleSave } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Save job" }));
    expect(onToggleSave).toHaveBeenCalledWith("j1");
    expect(onOpen).not.toHaveBeenCalled();
  });

  test("the bookmark label changes when the job is saved", () => {
    setup({ saved: true });
    expect(screen.getByRole("button", { name: "Remove from saved" })).toBeInTheDocument();
  });

  test("shows the application status when the student has applied", () => {
    setup({ applied: { status: "Shortlisted" } });
    expect(screen.getByText("Shortlisted")).toBeInTheDocument();
  });
});

describe("LiveJobRow", () => {
  const liveJob = {
    id: "live-1", title: "Live Dev", company: "Acme", location: "Berlin", type: "full_time",
    tags: ["a", "b", "c", "d", "e", "f"], summary: "Short summary", postedOn: "1/1/2024", url: "https://acme.test/job",
  };

  test("shows details and links to the company's page safely", () => {
    render(<LiveJobRow job={liveJob} />);
    expect(screen.getByText("Live Dev")).toBeInTheDocument();
    expect(screen.getByText("Short summary")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /View & apply/ });
    expect(link).toHaveAttribute("href", "https://acme.test/job");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  test("shows only the first five tags", () => {
    render(<LiveJobRow job={liveJob} />);
    expect(screen.getByText("e")).toBeInTheDocument();
    expect(screen.queryByText("f")).not.toBeInTheDocument();
  });

  test("shows a message instead of a link when the job has no URL", () => {
    render(<LiveJobRow job={{ ...liveJob, url: "" }} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("No link provided")).toBeInTheDocument();
  });
});
