import React from "react";

// "Nothing to show yet" box. Same dashed-border look as the empty boxes elsewhere in the app.
// `children` is optional: put a link or button there to tell the user what to do next.
export default function EmptyState({ title, message, children }) {
  return (
    <div style={{ padding: "26px 20px", textAlign: "center", color: "var(--muted)", border: "1px dashed var(--line)", borderRadius: 6 }}>
      {title && <div style={{ fontWeight: 600, color: "var(--ink)", marginBottom: 4, fontSize: 14 }}>{title}</div>}
      <div style={{ fontSize: 13.5, lineHeight: 1.55 }}>{message}</div>
      {children && <div style={{ marginTop: 14 }}>{children}</div>}
    </div>
  );
}
