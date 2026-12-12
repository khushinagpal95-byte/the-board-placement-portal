import React, { useMemo } from "react";
import EmptyState from "./EmptyState.jsx";

const SIZE = 140;
const STROKE = 22;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/* ---------------------------------------------------------
   Donut chart drawn with SVG circles.
   Each slice is a circle whose stroke is cut into a visible part (dash) and a gap.
   strokeDasharray = "visible gap", strokeDashoffset moves where the slice starts.
   data = [{ label, value, color }]
   useMemo: the slice geometry is only recalculated when `data` changes.
--------------------------------------------------------- */
function DonutChart({ data, centerLabel = "Total", emptyMessage = "No data to show yet." }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  const slices = useMemo(() => {
    let used = 0; // how much of the circle earlier slices already took
    return data
      .filter((item) => item.value > 0)
      .map((item) => {
        const length = (item.value / total) * CIRCUMFERENCE;
        const slice = { ...item, length, offset: -used };
        used += length;
        return slice;
      });
  }, [data, total]);

  if (total === 0) return <EmptyState message={emptyMessage} />;

  const summary = data.map((item) => `${item.label} ${item.value}`).join(", ");

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${centerLabel}: ${total}. ${summary}`}>
        {/* rotate -90deg so the first slice starts at the top (12 o'clock) */}
        <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
          {slices.map((slice) => (
            <circle key={slice.label} cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" strokeWidth={STROKE}
              style={{ stroke: slice.color }}
              strokeDasharray={`${slice.length} ${CIRCUMFERENCE - slice.length}`}
              strokeDashoffset={slice.offset} />
          ))}
        </g>
        <text x="50%" y="48%" textAnchor="middle" style={{ fontFamily: "var(--serif)", fontSize: 26, fontWeight: 600, fill: "var(--ink)" }}>{total}</text>
        <text x="50%" y="64%" textAnchor="middle" style={{ fontSize: 11, fill: "var(--muted)" }}>{centerLabel}</text>
      </svg>

      <ul aria-label="Legend" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6, fontSize: 13, flex: 1, minWidth: 140 }}>
        {data.map((item) => (
          <li key={item.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 2, background: item.color, flexShrink: 0 }} />
            <span style={{ flex: 1 }}>{item.label}</span>
            <span style={{ fontWeight: 600 }}>{item.value}</span>
            <span style={{ color: "var(--muted)", width: 40, textAlign: "right" }}>{Math.round((item.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default React.memo(DonutChart);
