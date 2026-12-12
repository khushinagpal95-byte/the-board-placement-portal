import React, { useId } from "react";

// A white card with a title. Every chart on the dashboard sits inside one of these.
// useId gives each card a unique id so the <section> can be "labelled by" its heading (accessibility).
export default function DashboardCard({ title, subtitle, children }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} style={{
      background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 6, padding: 18, minWidth: 0,
    }}>
      <h3 id={headingId} style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 600, margin: 0 }}>{title}</h3>
      {subtitle && <p style={{ fontSize: 12.5, color: "var(--muted)", margin: "3px 0 0", lineHeight: 1.5 }}>{subtitle}</p>}
      <div style={{ marginTop: 14 }}>{children}</div>
    </section>
  );
}
