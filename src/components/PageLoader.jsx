import React from "react";

/* ---------------------------------------------------------
   LOADING FALLBACK for lazy-loaded pages.
   While the browser downloads the JavaScript file of a page
   (code splitting), React shows this instead of a blank screen.
   Used by <Suspense fallback={<PageLoader />}> in PortalLayout and App.
--------------------------------------------------------- */
export default function PageLoader({ label = "Loading page…" }) {
  return (
    <div role="status" aria-live="polite" style={{
      minHeight: 280, display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", gap: 14, color: "var(--muted)", fontSize: 14,
    }}>
      <div className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
