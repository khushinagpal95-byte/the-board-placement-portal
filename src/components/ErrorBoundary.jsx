import React from "react";

/* ---------------------------------------------------------
   ERROR BOUNDARY (production readiness)
   If any component below it crashes while rendering, React would normally
   unmount the whole app and show a white screen. An error boundary catches
   the crash and shows a friendly message instead.

   It must be a CLASS component: React has no hook for this yet.
   It also catches a failed lazy-load, e.g. when the network drops while a
   page's JavaScript file is being downloaded.
--------------------------------------------------------- */
export function isChunkLoadError(error) {
  const text = `${error?.name || ""} ${error?.message || ""}`;
  return /ChunkLoadError|dynamically imported module|Loading chunk|Importing a module script failed/i.test(text);
}

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }

  // React calls this when a child throws: we remember the error so render() can show the fallback
  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // A real product would send this to an error-tracking service. We only log it.
    console.error("The Board crashed:", error, info?.componentStack);
  }

  reset() {
    this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const loadFailed = isChunkLoadError(error);
    return (
      <div role="alert" style={{
        maxWidth: 520, margin: "60px auto", padding: "28px 24px", textAlign: "center",
        border: "1px dashed var(--rust)", borderRadius: 6, background: "var(--surface)",
      }}>
        <h1 style={{ fontFamily: "var(--serif)", fontSize: 24, margin: "0 0 8px", color: "var(--rust)" }}>
          Something went wrong
        </h1>
        <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.6, margin: "0 0 20px" }}>
          {loadFailed
            ? "This page could not be downloaded. Check your internet connection, or a new version of the app may have been published. Reloading usually fixes it."
            : "An unexpected error stopped this page from showing. Your saved data is safe in this browser."}
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          {loadFailed
            ? <button className="btn-primary" onClick={() => window.location.reload()}>Reload page</button>
            : <button className="btn-primary" onClick={this.reset}>Try again</button>}
          {/* a normal link (full page load) so it works even if the router is the thing that broke */}
          <a className="btn-ghost" href="/">Back to The Board</a>
        </div>
      </div>
    );
  }
}
