import React from "react";
import { render } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { ToastProvider } from "../context/ToastContext.jsx";
import { RoleProvider } from "../context/RoleContext.jsx";
import { useJobStore } from "../store/useJobStore.js";

/* ---------------------------------------------------------
   Helpers shared by many tests.
   renderWithProviders: renders a component the same way the real app does -
   inside a router, the toast provider and the role provider.
--------------------------------------------------------- */

// Shows the current URL on screen so a test can check "did we navigate to ...?"
export function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname + location.search}</div>;
}

// pretend the user already picked a role on the role picker
export function setSavedRole(role) {
  localStorage.setItem("theboard-role", JSON.stringify(role));
}

export function renderWithProviders(ui, { route = "/", role } = {}) {
  if (role) setSavedRole(role);
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ToastProvider>
        <RoleProvider>
          {ui}
          <LocationDisplay />
        </RoleProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

// The Zustand store is one shared object, so every test file resets it to the original demo data.
export function resetStore() {
  useJobStore.getState().resetDemoData();
}
