import React from "react";
import { render, screen, within } from "@testing-library/react";
import StatCard from "../../components/dashboard/StatCard.jsx";
import ProgressBar from "../../components/dashboard/ProgressBar.jsx";
import BarChart from "../../components/dashboard/BarChart.jsx";
import DonutChart from "../../components/dashboard/DonutChart.jsx";
import EmptyState from "../../components/dashboard/EmptyState.jsx";
import DashboardCard from "../../components/dashboard/DashboardCard.jsx";

/* COMPONENT (UI) TESTS for the reusable dashboard component set. Each is tested alone with fake props. */

describe("StatCard", () => {
  test("shows the label, the value and the hint", () => {
    render(<StatCard label="Applications" value={4} hint="Average CTC ₹10 LPA" />);
    const card = screen.getByRole("group", { name: "Applications" });
    expect(within(card).getByText("4")).toBeInTheDocument();
    expect(within(card).getByText("Average CTC ₹10 LPA")).toBeInTheDocument();
  });

  test("works without a hint and shows zero values", () => {
    render(<StatCard label="Saved jobs" value={0} />);
    expect(within(screen.getByRole("group", { name: "Saved jobs" })).getByText("0")).toBeInTheDocument();
  });

  test("draws an icon when one is given", () => {
    const Icon = (props) => <svg data-testid="icon" {...props} />;
    render(<StatCard label="X" value={1} icon={Icon} />);
    expect(screen.getByTestId("icon")).toBeInTheDocument();
  });
});

describe("ProgressBar", () => {
  test("exposes its value to assistive technology", () => {
    render(<ProgressBar label="Profile completion" value={60} />);
    const bar = screen.getByRole("progressbar", { name: "Profile completion" });
    expect(bar).toHaveAttribute("aria-valuenow", "60");
    expect(screen.getByText("60%")).toBeInTheDocument();
  });

  test("keeps the value between 0 and 100", () => {
    const { rerender } = render(<ProgressBar label="P" value={250} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    rerender(<ProgressBar label="P" value={-5} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });

  test("can show custom detail text", () => {
    render(<ProgressBar label="Matching" value={50} detail="4 of 8" />);
    expect(screen.getByText("4 of 8")).toBeInTheDocument();
  });
});

describe("BarChart", () => {
  const data = [{ label: "Full-time", value: 4 }, { label: "Internship", value: 2 }];

  test("lists every item with its value", () => {
    render(<BarChart title="By type" data={data} />);
    const list = screen.getByRole("list", { name: "By type" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(within(list).getByText("Full-time")).toBeInTheDocument();
    expect(within(list).getByText("4")).toBeInTheDocument();
  });

  test("the longest bar is 100% wide and the others are proportional", () => {
    render(<BarChart title="By type" data={data} />);
    const fills = screen.getAllByTestId("bar-fill");
    expect(fills[0]).toHaveStyle({ width: "100%" });
    expect(fills[1]).toHaveStyle({ width: "50%" });
  });

  test("shows the empty message when there is no data or all values are zero", () => {
    const { rerender } = render(<BarChart title="T" data={[]} emptyMessage="Nothing yet." />);
    expect(screen.getByText("Nothing yet.")).toBeInTheDocument();
    rerender(<BarChart title="T" data={[{ label: "A", value: 0 }]} emptyMessage="Nothing yet." />);
    expect(screen.getByText("Nothing yet.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

describe("DonutChart", () => {
  const data = [
    { label: "Applied", value: 3, color: "orange" },
    { label: "Offer", value: 1, color: "green" },
    { label: "Rejected", value: 0, color: "red" },
  ];

  test("shows the total, a text summary and a legend with counts and percentages", () => {
    render(<DonutChart data={data} centerLabel="Applications" />);
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", expect.stringContaining("Applications: 4"));
    const legend = screen.getByRole("list", { name: "Legend" });
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("75%")).toBeInTheDocument(); // Applied 3 of 4
    expect(within(legend).getByText("25%")).toBeInTheDocument(); // Offer 1 of 4
  });

  test("draws a slice only for values above zero", () => {
    const { container } = render(<DonutChart data={data} />);
    expect(container.querySelectorAll("circle")).toHaveLength(2);
  });

  test("shows the empty message when the total is zero", () => {
    render(<DonutChart data={[{ label: "A", value: 0, color: "red" }]} emptyMessage="No data." />);
    expect(screen.getByText("No data.")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});

describe("EmptyState and DashboardCard", () => {
  test("EmptyState shows title, message and an optional action", () => {
    render(<EmptyState title="No applications yet" message="Apply to a role."><button>Browse jobs</button></EmptyState>);
    expect(screen.getByText("No applications yet")).toBeInTheDocument();
    expect(screen.getByText("Apply to a role.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Browse jobs" })).toBeInTheDocument();
  });

  test("DashboardCard is a labelled region containing its children", () => {
    render(<DashboardCard title="Application status" subtitle="Where you stand"><p>chart here</p></DashboardCard>);
    const region = screen.getByRole("region", { name: "Application status" });
    expect(within(region).getByText("Where you stand")).toBeInTheDocument();
    expect(within(region).getByText("chart here")).toBeInTheDocument();
  });
});
