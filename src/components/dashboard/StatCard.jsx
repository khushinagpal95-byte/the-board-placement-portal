import React from "react";

/* ---------------------------------------------------------
   Summary card: one big number with a label.
   React.memo: this card only needs to re-draw when its own props change.
   The dashboard has several cards and the page re-renders whenever the store
   changes, so memo skips the cards whose numbers did not change.
   `icon` is a component (e.g. from lucide-react) - optional.
--------------------------------------------------------- */
function StatCard({ label, value, hint, icon: Icon, accent = "var(--teal)" }) {
  return (
    <div role="group" aria-label={label} style={{
      background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 6,
      padding: "16px 18px", borderTop: `3px solid ${accent}`, minWidth: 0,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{label}</span>
        {Icon && <Icon size={16} color={accent} aria-hidden="true" />}
      </div>
      <div style={{ fontFamily: "var(--serif)", fontSize: 30, fontWeight: 600, margin: "6px 0 2px", lineHeight: 1.1 }}>{value}</div>
      {hint && <div style={{ fontSize: 12, color: "var(--muted)" }}>{hint}</div>}
    </div>
  );
}

export default React.memo(StatCard);
