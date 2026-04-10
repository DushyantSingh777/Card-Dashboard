import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = {
  good: "#4CAF50",
  slow: "#FF9800",
  empty: "#9E9E9E",
};

const LABELS = {
  good: "Good Speed (≥50 Mbps)",
  slow: "Slow (<50 Mbps)",
  empty: "Empty / Failed",
};

export default function CardPieChart({ data, label }) {
  if (!data || data.total === 0) {
    return <p style={{ textAlign: "center" }}>No card data available.</p>;
  }

  const chartData = [
    { name: LABELS.good, value: data.good, key: "good" },
    { name: LABELS.slow, value: data.slow, key: "slow" },
    { name: LABELS.empty, value: data.empty, key: "empty" },
  ].filter((d) => d.value > 0);

  return (
    <div className="chart-card">
      <h3>Card Speed Distribution — {label}</h3>
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            outerRadius={110}
            dataKey="value"
            label={({ name, value }) => `${name}: ${value}`}
          >
            {chartData.map((entry) => (
              <Cell key={entry.key} fill={COLORS[entry.key]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
      <div className="pie-summary">
        <span className="badge good">{data.good} Good</span>
        <span className="badge slow">{data.slow} Slow</span>
        <span className="badge empty">{data.empty} Empty</span>
        <span className="badge total">{data.total} Total</span>
      </div>
    </div>
  );
}
