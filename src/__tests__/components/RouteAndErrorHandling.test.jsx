import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "../../components/ProtectedRoute.jsx";
import ErrorBoundary, { isChunkLoadError } from "../../components/ErrorBoundary.jsx";
import PageLoader from "../../components/PageLoader.jsx";
import { RoleProvider } from "../../context/RoleContext.jsx";
import { setSavedRole } from "../../test/testUtils.jsx";

/* ---------- ProtectedRoute: UI + routing test ---------- */
function renderGuarded(startAt, role) {
  if (role) setSavedRole(role);
  return render(
    <MemoryRouter initialEntries={[startAt]}>
      <RoleProvider>
        <Routes>
          <Route path="/" element={<div>Role picker page</div>} />
          <Route path="/student" element={<ProtectedRoute role="student"><div>Student area</div></ProtectedRoute>} />
          <Route path="/recruiter" element={<ProtectedRoute role="recruiter"><div>Recruiter area</div></ProtectedRoute>} />
        </Routes>
      </RoleProvider>
    </MemoryRouter>
  );
}

describe("ProtectedRoute", () => {
  test("no role chosen -> redirected to the role picker", () => {
    renderGuarded("/student");
    expect(screen.getByText("Role picker page")).toBeInTheDocument();
  });

  test("correct role -> the page is shown", () => {
    renderGuarded("/student", "student");
    expect(screen.getByText("Student area")).toBeInTheDocument();
  });

  test("wrong role -> redirected to that role's own home", () => {
    renderGuarded("/recruiter", "student");
    expect(screen.getByText("Student area")).toBeInTheDocument();
    expect(screen.queryByText("Recruiter area")).not.toBeInTheDocument();
  });
});

/* ---------- ErrorBoundary ---------- */
function Bomb({ explode, message = "Boom" }) {
  if (explode) throw new Error(message);
  return <div>All good</div>;
}

describe("ErrorBoundary", () => {
  // React logs caught errors to console.error. We silence it so the test output stays clean.
  beforeEach(() => { jest.spyOn(console, "error").mockImplementation(() => {}); });
  afterEach(() => { console.error.mockRestore(); });

  test("renders its children when nothing is wrong", () => {
    render(<ErrorBoundary><Bomb explode={false} /></ErrorBoundary>);
    expect(screen.getByText("All good")).toBeInTheDocument();
  });

  test("shows a friendly fallback instead of crashing", () => {
    render(<ErrorBoundary><Bomb explode /></ErrorBoundary>);
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(screen.getByRole("link", { name: "Back to The Board" })).toHaveAttribute("href", "/");
    expect(screen.queryByText("All good")).not.toBeInTheDocument();
  });

  test("'Try again' shows the children again once the problem is gone", async () => {
    let explode = true;
    const Flaky = () => <Bomb explode={explode} />;
    render(<ErrorBoundary><Flaky /></ErrorBoundary>);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();

    explode = false; // the problem is fixed
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("All good")).toBeInTheDocument();
  });

  test("a failed lazy-load shows a reload message instead of 'Try again'", () => {
    render(<ErrorBoundary><Bomb explode message="Failed to fetch dynamically imported module: /assets/Page.js" /></ErrorBoundary>);
    expect(screen.getByText(/could not be downloaded/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  test("isChunkLoadError recognises download failures only", () => {
    expect(isChunkLoadError(new Error("Loading chunk 5 failed"))).toBe(true);
    expect(isChunkLoadError({ name: "ChunkLoadError", message: "x" })).toBe(true);
    expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });
});

/* ---------- PageLoader (the Suspense fallback) ---------- */
describe("PageLoader", () => {
  test("announces loading to screen readers", () => {
    render(<PageLoader />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading page…");
  });

  test("accepts a custom label", () => {
    render(<PageLoader label="Loading insights…" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading insights…");
  });
});
