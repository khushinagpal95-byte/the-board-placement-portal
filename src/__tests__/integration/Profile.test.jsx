import React from "react";
import { screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Routes, Route } from "react-router-dom";
import Profile from "../../pages/student/Profile.jsx";
import { renderWithProviders, resetStore } from "../../test/testUtils.jsx";
import { useJobStore } from "../../store/useJobStore.js";

const renderProfile = () =>
  renderWithProviders(<Routes><Route path="/student/profile" element={<Profile />} /></Routes>, { route: "/student/profile", role: "student" });

beforeEach(() => resetStore());

describe("Profile form: validation", () => {
  test("submitting an empty form shows every error and saves nothing", async () => {
    renderProfile();
    await userEvent.click(screen.getByRole("button", { name: "Save profile" }));
    expect(screen.getByText("Full name is required.")).toBeInTheDocument();
    expect(screen.getByText("Branch is required.")).toBeInTheDocument();
    expect(screen.getByText("CGPA is required.")).toBeInTheDocument();
    expect(screen.getByText("Pick at least one skill.")).toBeInTheDocument();
    expect(useJobStore.getState().profile.name).toBe("");
  });

  test("leaving a field (blur) validates just that field", async () => {
    renderProfile();
    await userEvent.type(screen.getByLabelText("CGPA"), "15");
    await userEvent.tab();
    expect(screen.getByText("CGPA must be between 0 and 10.")).toBeInTheDocument();
    expect(screen.queryByText("Full name is required.")).not.toBeInTheDocument();
  });

  test("typing in a field clears its error", async () => {
    renderProfile();
    await userEvent.click(screen.getByRole("button", { name: "Save profile" }));
    expect(screen.getByText("Full name is required.")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Full name"), "P");
    expect(screen.queryByText("Full name is required.")).not.toBeInTheDocument();
  });
});

describe("Profile form: saving", () => {
  test("a valid form is saved to the store and confirmed with a toast", async () => {
    renderProfile();
    await userEvent.type(screen.getByLabelText("Full name"), "Priya Sharma");
    await userEvent.type(screen.getByLabelText("Branch"), "CSE");
    await userEvent.type(screen.getByLabelText("CGPA"), "8.2");
    await userEvent.click(screen.getByRole("button", { name: "React" }));
    await userEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(useJobStore.getState().profile).toMatchObject({ name: "Priya Sharma", branch: "CSE", cgpa: "8.2", skills: ["React"] });
    expect(screen.getByRole("status")).toHaveTextContent("Profile saved");
  });

  test("the completion meter updates while typing", async () => {
    renderProfile();
    expect(screen.getByText("0%")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Full name"), "Priya");
    expect(screen.getByText("20%")).toBeInTheDocument();
  });
});

describe("Profile form: resume upload", () => {
  const upload = (file) => {
    const input = document.querySelector('input[type="file"]');
    fireEvent.change(input, { target: { files: [file] } });
  };

  test("rejects a file that is not PDF or Word", () => {
    renderProfile();
    upload(new File(["x"], "notes.txt", { type: "text/plain" }));
    expect(screen.getByText("Only PDF or Word documents are accepted.")).toBeInTheDocument();
    expect(useJobStore.getState().profile.resumeName).toBe("");
  });

  test("rejects a file larger than 2 MB", () => {
    renderProfile();
    const big = new File(["x"], "big.pdf", { type: "application/pdf" });
    Object.defineProperty(big, "size", { value: 3 * 1024 * 1024 });
    upload(big);
    expect(screen.getByText("File must be under 2 MB.")).toBeInTheDocument();
  });

  test("accepts a PDF, stores only its name, and it can be removed", async () => {
    renderProfile();
    upload(new File(["x"], "cv.pdf", { type: "application/pdf" }));
    expect(useJobStore.getState().profile.resumeName).toBe("cv.pdf");
    expect(screen.getByText("cv.pdf")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Remove resume" }));
    expect(useJobStore.getState().profile.resumeName).toBe("");
  });
});
