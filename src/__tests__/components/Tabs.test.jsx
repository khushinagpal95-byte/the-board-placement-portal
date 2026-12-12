import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Tabs from "../../components/Tabs.jsx";
import Pill from "../../components/Pill.jsx";
import DataBadge from "../../components/DataBadge.jsx";
import StatusStepper from "../../components/StatusStepper.jsx";

const tabs = [{ id: "demo", label: "Demo jobs" }, { id: "live", label: "Live jobs (API)" }];

describe("Tabs", () => {
  test("marks the active tab and reports clicks", async () => {
    const onChange = jest.fn();
    render(<Tabs tabs={tabs} activeId="demo" onChange={onChange} />);
    expect(screen.getByRole("tab", { name: "Demo jobs" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Live jobs (API)" })).toHaveAttribute("aria-selected", "false");

    await userEvent.click(screen.getByRole("tab", { name: "Live jobs (API)" }));
    expect(onChange).toHaveBeenCalledWith("live");
  });
});

describe("Pill", () => {
  test("shows its label and handles clicks", async () => {
    const onClick = jest.fn();
    render(<Pill active={false} onClick={onClick}>React</Pill>);
    await userEvent.click(screen.getByRole("button", { name: "React" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("DataBadge", () => {
  test("labels demo and live data differently", () => {
    const { rerender } = render(<DataBadge kind="demo" />);
    expect(screen.getByText("Demo data")).toBeInTheDocument();
    rerender(<DataBadge kind="live" />);
    expect(screen.getByText("Live data · Arbeitnow API")).toBeInTheDocument();
  });
});

describe("StatusStepper", () => {
  test("shows the four steps", () => {
    render(<StatusStepper status="Interview" />);
    ["Applied", "Shortlisted", "Interview", "Offer"].forEach((step) => expect(screen.getByText(step)).toBeInTheDocument());
    expect(screen.queryByText("Not moving forward")).not.toBeInTheDocument();
  });

  test("shows a clear message for a rejected application", () => {
    render(<StatusStepper status="Rejected" />);
    expect(screen.getByText("Not moving forward")).toBeInTheDocument();
  });
});
