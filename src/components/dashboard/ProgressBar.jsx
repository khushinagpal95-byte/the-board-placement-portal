import React from "react";

// A labelled horizontal progress bar. `value` is a percentage from 0 to 100.
// role="progressbar" + aria-valuenow lets screen readers announce it.
function ProgressBar({ label, value, detail, color = "var(--teal)" }) {
  const safeValue = Math.min(100, Math.max(0, Number(value) || 0)); // keep it inside 0-100
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: "var(--muted)", marginBottom: 5 }}>
        <span>{label}</span>
        <span>{detail ?? `${safeValue}%`}</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={safeValue}
        style={{ height: 8, background: "var(--line)", borderRadius: 999, overflow: "hidden" }}>
        <div style={{ width: `${safeValue}%`, height: "100%", background: color, borderRadius: 999, transition: "width .3s" }} />
      </div>
    </div>
  );
}

export default React.memo(ProgressBar);
