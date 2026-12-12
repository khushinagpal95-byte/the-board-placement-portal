import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../../App.jsx";
import { resetStore, setSavedRole } from "../../test/testUtils.jsx";

/* END-TO-END style tests of the WHOLE app (real router, real lazy-loaded pages, real store).
   Lazy pages download asynchronously, so we use findBy... (it waits) instead of getBy... */

const renderApp = (route = "/") =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>
  );

beforeEach(() => {
  resetStore();
  global.fetch = jest.fn().mockRejectedValue(new TypeError("offline")); // the live API is never reached
});
afterEach(() => { delete global.fetch; });

describe("Role selection and protected routes", () => {
  test("the landing page asks the user to pick a role", () => {
    renderApp("/");
    expect(screen.getByRole("heading", { name: "The Board" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /I'm a student/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /I'm a recruiter/ })).toBeInTheDocument();
  });

  test("opening a protected URL without a role redirects to the picker", () => {
    renderApp("/student/applications");
    expect(screen.getByRole("button", { name: /I'm a student/ })).toBeInTheDocument();
  });

  test("after choosing a role the user returns to the page they wanted", async () => {
    renderApp("/student/applications");
    await userEvent.click(screen.getByRole("button", { name: /I'm a student/ }));
    expect(await screen.findByRole("heading", { name: "Your applications" })).toBeInTheDocument();
  });

  test("a student cannot open recruiter pages (redirected home)", async () => {
    setSavedRole("student");
    renderApp("/recruiter/post");
    expect(await screen.findByText("Frontend Engineer Intern")).toBeInTheDocument(); // the student's browse page
    expect(screen.queryByRole("heading", { name: "Post a job" })).not.toBeInTheDocument();
  });

  test("an unknown URL shows the 404 page", () => {
    renderApp("/no/such/page");
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});

describe("Student journey (lazy-loaded pages)", () => {
  beforeEach(() => setSavedRole("student"));

  test("browse page loads and the nav bar shows the new Insights link", async () => {
    renderApp("/student");
    expect(await screen.findByText("Frontend Engineer Intern")).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Insights" })).toBeInTheDocument();
  });

  test("navigating to Insights lazy-loads the dashboard", async () => {
    renderApp("/student");
    await screen.findByText("Frontend Engineer Intern");
    await userEvent.click(screen.getByRole("link", { name: "Insights" }));
    expect(await screen.findByRole("heading", { name: "Placement insights" })).toBeInTheDocument();
  });

  test("opening a job, applying without a resume is redirected to the profile page", async () => {
    renderApp("/student");
    await userEvent.click(await screen.findByText("Frontend Engineer Intern"));
    expect(await screen.findByRole("heading", { name: "Frontend Engineer Intern" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Apply now" }));
    expect(await screen.findByRole("heading", { name: "Your profile" })).toBeInTheDocument();
  });

  test("a refresh on a deep link (direct URL) renders that page", async () => {
    renderApp("/student/jobs/j3");
    expect(await screen.findByRole("heading", { name: "Data Analyst — Grad Program" })).toBeInTheDocument();
  });

  test("an unknown URL inside the student area shows the 404 page with the nav bar", async () => {
    renderApp("/student/nope");
    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
  });
});

describe("Recruiter journey", () => {
  beforeEach(() => setSavedRole("recruiter"));

  test("shows the postings page and the Insights link", async () => {
    renderApp("/recruiter");
    expect(await screen.findByRole("heading", { name: "Your postings" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Insights" })).toHaveAttribute("href", "/recruiter/insights");
  });

  test("navigating to Insights lazy-loads the hiring dashboard", async () => {
    renderApp("/recruiter");
    await screen.findByRole("heading", { name: "Your postings" });
    await userEvent.click(screen.getByRole("link", { name: "Insights" }));
    expect(await screen.findByRole("heading", { name: "Hiring insights" })).toBeInTheDocument();
  });

  test("the whole create flow works through the real app", async () => {
    renderApp("/recruiter/post");
    await userEvent.type(await screen.findByLabelText("Title"), "QA Engineer");
    await userEvent.type(screen.getByLabelText("Location"), "Noida");
    await userEvent.type(screen.getByLabelText("CTC (LPA)"), "9");
    await userEvent.click(screen.getByRole("button", { name: "Publish job" }));
    expect(await screen.findByText("QA Engineer")).toBeInTheDocument();
  });

  test("Switch role returns to the role picker", async () => {
    renderApp("/recruiter");
    await userEvent.click(await screen.findByRole("link", { name: "Switch role" }));
    expect(screen.getByRole("button", { name: /I'm a student/ })).toBeInTheDocument();
  });
});
