import React from "react";
import EmptyState from "./EmptyState.jsx";

/* ---------------------------------------------------------
   Horizontal bar chart made from plain <div>s (no chart library needed).
   data = [{ label: "Full-time", value: 3, color?: "var(--teal)" }, ...]
   The bar length is value / biggest value. The number is always printed as
   text too, so the chart is readable without colour or sight.
--------------------------------------------------------- */
function BarChart({ data, title, color = "var(--teal)", emptyMessage = "No data to show yet." }) {
  const hasData = data.some((item) => item.value > 0);
  if (!hasData) return <EmptyState message={emptyMessage} />;

  const max = Math.max(...data.map((item) => item.value));
  return (
    <ul aria-label={title} style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
      {data.map((item) => (
        <li key={item.label} style={{ display: "grid", gridTemplateColumns: "minmax(70px, 120px) 1fr 28px", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12.5, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={item.label}>
            {item.label}
          </span>
          <span aria-hidden="true" style={{ height: 10, background: "var(--line)", borderRadius: 999, overflow: "hidden" }}>
            <span data-testid="bar-fill" style={{ display: "block", height: "100%", width: `${(item.value / max) * 100}%`, background: item.color || color, borderRadius: 999 }} />
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 600, textAlign: "right" }}>{item.value}</span>
        </li>
      ))}
    </ul>
  );
}

export default React.memo(BarChart);
